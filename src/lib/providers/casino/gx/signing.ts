import { createHash, verify as ed25519Verify, sign as ed25519Sign, createPrivateKey, createPublicKey } from 'node:crypto';

// Per GX spec sections 2.1 (Ed25519 + base64url nopad), 2.2 (five headers),
// 2.3 (seven-line canonical string), 2.4 (query normalization),
// 2.5 (±30s timestamp skew), 2.6 (nonce replay), 2.7 (verification order).

export const MAX_SKEW_MS = 30_000;
export const NONCE_TTL_MS = 60_000;
export const MAX_BODY_BYTES = 256 * 1024;

export interface GxTrustedKey {
  keyId: string;
  publicKey: Buffer; // raw 32-byte Ed25519 public key
  status: 'ACTIVE' | 'GRACE' | 'PENDING';
}

export interface GxHeaders {
  keyId: string;
  timestamp: string;
  nonce: string;
  contentSha256: string;
  signature: string;
}

export type GxVerifyFailure = 505 | 800 | 801 | 802 | 520;

export interface GxVerifyResult {
  ok: boolean;
  code: 0 | GxVerifyFailure;
  message: string;
}

/** base64url without padding — RFC 4648 §5 */
export function b64urlEncode(buf: Buffer): string {
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Tolerant base64url decoder: accepts standard base64 (+/) and padding too, per spec 2.1 */
export function b64urlDecode(input: string): Buffer | null {
  const trimmed = (input || '').trim();
  if (!trimmed) return null;
  const normalized = trimmed.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  try {
    return Buffer.from(padded, 'base64');
  } catch {
    return null;
  }
}

export function sha256b64url(bytes: Buffer): string {
  return b64urlEncode(createHash('sha256').update(bytes).digest());
}

/** Per spec 2.4, sort by raw bytes, keep `=` only when value non-empty. */
export function normalizeQuery(rawQuery: string): string {
  let q = rawQuery || '';
  if (q.startsWith('?')) q = q.slice(1);
  if (!q) return '';
  const pairs: Array<[string, string]> = [];
  for (const seg of q.split('&')) {
    if (seg === '') continue;
    const idx = seg.indexOf('=');
    if (idx === -1) {
      pairs.push([seg, '']);
    } else {
      pairs.push([seg.slice(0, idx), seg.slice(idx + 1)]);
    }
  }
  pairs.sort((a, b) => {
    if (a[0] < b[0]) return -1;
    if (a[0] > b[0]) return 1;
    if (a[1] < b[1]) return -1;
    if (a[1] > b[1]) return 1;
    return 0;
  });
  return pairs.map(([k, v]) => (v === '' ? k : `${k}=${v}`)).join('&');
}

/** Spec 2.3: upper(method) \n path \n normQuery \n body_hash \n ts \n nonce \n keyId. No trailing \n. */
export function buildCanonicalString(parts: {
  method: string;
  path: string;
  rawQuery: string;
  bodyHashB64Url: string;
  timestamp: string;
  nonce: string;
  keyId: string;
}): string {
  return [
    parts.method.toUpperCase(),
    parts.path,
    normalizeQuery(parts.rawQuery),
    parts.bodyHashB64Url,
    parts.timestamp,
    parts.nonce,
    parts.keyId,
  ].join('\n');
}

export function extractHeaders(get: (name: string) => string | null | undefined): GxHeaders | null {
  const keyId = (get('x-key-id') || '').trim();
  const timestamp = (get('x-timestamp') || '').trim();
  const nonce = (get('x-nonce') || '').trim();
  const contentSha256 = (get('x-content-sha256') || '').trim();
  const signature = (get('x-signature') || '').trim();
  if (!keyId || !timestamp || !nonce || !contentSha256 || !signature) return null;
  return { keyId, timestamp, nonce, contentSha256, signature };
}

// ── In-memory nonce store ───────────────────────────────────────────────────
// Per spec 2.6: 60-second window, keyed by `keyId:nonce`, atomic set-if-absent.
// For multi-instance deployments, replace with Redis SETNX or a DB unique constraint.

const nonceStore = new Map<string, number>();

function nonceGcIfNeeded() {
  if (nonceStore.size < 50_000) return;
  const now = Date.now();
  for (const [k, exp] of nonceStore) {
    if (exp <= now) nonceStore.delete(k);
  }
}

/** Returns true if nonce was fresh (and reserved it). False if already seen. */
export function reserveNonce(keyId: string, nonce: string, now = Date.now()): boolean {
  const k = `${keyId}:${nonce}`;
  const existing = nonceStore.get(k);
  if (existing && existing > now) return false;
  nonceStore.set(k, now + NONCE_TTL_MS);
  nonceGcIfNeeded();
  return true;
}

// ── Trusted keys ────────────────────────────────────────────────────────────

/**
 * Parse `GX_TRUSTED_PUBLIC_KEYS` env: comma-separated entries of
 *   keyId:base64urlPubKey[:status]
 */
export function parseTrustedKeysEnv(raw: string): GxTrustedKey[] {
  if (!raw) return [];
  const out: GxTrustedKey[] = [];
  for (const entry of raw.split(',')) {
    const [keyId, pub, status] = entry.trim().split(':');
    if (!keyId || !pub) continue;
    const buf = b64urlDecode(pub);
    if (!buf || buf.length !== 32) continue;
    const st = (status || 'ACTIVE').toUpperCase() as GxTrustedKey['status'];
    if (st !== 'ACTIVE' && st !== 'GRACE' && st !== 'PENDING') continue;
    out.push({ keyId, publicKey: buf, status: st });
  }
  return out;
}

/** Turn a raw 32-byte Ed25519 public key into a KeyObject usable by node:crypto verify(). */
function rawEd25519PublicKey(raw: Buffer) {
  // Ed25519 public SPKI prefix: 302a300506032b6570032100 || key
  const spki = Buffer.concat([
    Buffer.from('302a300506032b6570032100', 'hex'),
    raw,
  ]);
  return createPublicKey({ key: spki, format: 'der', type: 'spki' });
}

/** Turn a raw 32-byte Ed25519 seed into a KeyObject usable by node:crypto sign(). */
export function rawEd25519PrivateKey(seed: Buffer) {
  // PKCS#8 prefix for Ed25519: 302e020100300506032b657004220420 || seed
  const pkcs8 = Buffer.concat([
    Buffer.from('302e020100300506032b657004220420', 'hex'),
    seed,
  ]);
  return createPrivateKey({ key: pkcs8, format: 'der', type: 'pkcs8' });
}

export function verifySignature(
  canonicalString: string,
  signatureB64Url: string,
  publicKey: Buffer
): boolean {
  const sig = b64urlDecode(signatureB64Url);
  if (!sig || sig.length !== 64) return false;
  try {
    const keyObj = rawEd25519PublicKey(publicKey);
    return ed25519Verify(null, Buffer.from(canonicalString, 'utf8'), keyObj, sig);
  } catch {
    return false;
  }
}

/** Sign (used by our outgoing requests, e.g. GetKey callbacks, future RegisterPlayer). */
export function signCanonical(canonicalString: string, seed: Buffer): string {
  const keyObj = rawEd25519PrivateKey(seed);
  const sig = ed25519Sign(null, Buffer.from(canonicalString, 'utf8'), keyObj);
  return b64urlEncode(sig);
}

/**
 * Full verification per spec 2.7 verification order. Returns { ok, code, message }.
 *
 * Call this in every signed callback handler BEFORE touching business logic.
 * `trustedKeys` should include ACTIVE keys and any GRACE keys not yet expired.
 */
export function verifyIncomingRequest(opts: {
  method: string;
  path: string; // exactly as received, before any proxy rewrite
  rawQuery: string;
  bodyBytes: Buffer;
  headers: GxHeaders;
  trustedKeys: GxTrustedKey[];
  now?: number;
}): GxVerifyResult {
  const now = opts.now ?? Date.now();

  // 2.7 step 1 — headers already extracted (null return => 505)
  if (opts.bodyBytes.length > MAX_BODY_BYTES) {
    return { ok: false, code: 505, message: 'Required field cannot be empty or null' };
  }

  // 2.7 step 2 — parseable timestamp
  const ts = Number(opts.headers.timestamp);
  if (!Number.isFinite(ts) || !/^\d+$/.test(opts.headers.timestamp)) {
    return { ok: false, code: 505, message: 'Required field cannot be empty or null' };
  }

  // 2.7 step 3 — ±30s skew
  if (Math.abs(now - ts) > MAX_SKEW_MS) {
    return { ok: false, code: 802, message: 'Invalid Parameter' };
  }

  // 2.7 step 4 — key lookup
  const key = opts.trustedKeys.find(
    (k) => k.keyId === opts.headers.keyId && (k.status === 'ACTIVE' || k.status === 'GRACE')
  );
  if (!key) return { ok: false, code: 800, message: 'Key is not authenticated' };

  // 2.7 step 5 — body hash matches X-Content-SHA256
  const actualHash = sha256b64url(opts.bodyBytes);
  if (actualHash !== opts.headers.contentSha256) {
    return { ok: false, code: 802, message: 'Invalid Parameter' };
  }

  // 2.7 step 6 — nonce replay (atomic set-if-absent)
  if (!reserveNonce(opts.headers.keyId, opts.headers.nonce, now)) {
    return { ok: false, code: 802, message: 'Invalid Parameter' };
  }

  // 2.7 step 7 — Ed25519 signature over canonical string
  const canonical = buildCanonicalString({
    method: opts.method,
    path: opts.path,
    rawQuery: opts.rawQuery,
    bodyHashB64Url: actualHash,
    timestamp: opts.headers.timestamp,
    nonce: opts.headers.nonce,
    keyId: opts.headers.keyId,
  });
  if (!verifySignature(canonical, opts.headers.signature, key.publicKey)) {
    return { ok: false, code: 801, message: 'Invalid Signature' };
  }

  return { ok: true, code: 0, message: 'OK' };
}

/** Fingerprint per spec 1.3: SHA256:<standard-base64-nopad(SHA-256(32-byte pubkey))> */
export function publicKeyFingerprint(raw: Buffer): string {
  const digest = createHash('sha256').update(raw).digest('base64').replace(/=+$/, '');
  return `SHA256:${digest}`;
}
