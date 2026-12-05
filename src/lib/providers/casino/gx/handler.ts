import { NextResponse, type NextRequest } from 'next/server';
import { getServerEnv } from '@/lib/env';
import {
  extractHeaders,
  parseTrustedKeysEnv,
  verifyIncomingRequest,
  b64urlDecode,
} from './signing';

// Per GX spec section 6.0:
//   - Every callback answers HTTP 200 with JSON body { Code: <int>, Message: <str> }.
//   - Signature failures are 200 with Code 801/802/800/505/520.
//   - Transport failures (not 200) tell GX "did not reach a handler".
// Per spec 6.0 timeouts: aim to answer well within 1s; max budget is 3s (PlaceBet) / 10s (KeyAuth).

export interface GxCallbackContext {
  merchantCode: string; // from env
  body: Record<string, unknown>; // parsed JSON
  bodyBytes: Buffer; // raw bytes that were signed
  verifiedKeyId: string;
}

export type GxHandlerFn = (ctx: GxCallbackContext) => Promise<Record<string, unknown>>;

function json200(body: Record<string, unknown>) {
  const message = typeof body.Message === 'string' ? body.Message : 'OK';
  return NextResponse.json(body, {
    status: 200,
    headers: { 'X-Gx-Code': message },
  });
}

/**
 * Wrap a signed callback handler. Reads the raw body once (because the body hash
 * must cover the exact bytes we signed over — never JSON.stringify(parsed)).
 * Performs full spec-2.7 verification before invoking `fn`.
 *
 * If `GX_TRUSTED_PUBLIC_KEYS` is empty (pre-boarding), returns 800 for every
 * request — your account isn't live yet, nothing to verify against.
 */
export function createSignedCallback(fn: GxHandlerFn) {
  return async (req: NextRequest): Promise<NextResponse> => {
    const env = getServerEnv();

    // Read raw body bytes (not req.json(), which re-serializes).
    const bodyBytes = Buffer.from(await req.arrayBuffer());

    const headers = extractHeaders((name) => req.headers.get(name));
    if (!headers) {
      return json200({ Code: 505, Message: 'Required field cannot be empty or null' });
    }

    const trustedKeys = parseTrustedKeysEnv(env.gxTrustedPublicKeys);
    if (trustedKeys.length === 0) {
      // Pre-boarding: we have no GX public keys to verify against. Spec says 800.
      return json200({
        Code: 800,
        Message: 'Key is not authenticated — no trusted GX keys configured yet',
      });
    }

    // Strip query from pathname. Next.js gives us a normalized URL.
    const url = new URL(req.url);
    const result = verifyIncomingRequest({
      method: req.method,
      path: url.pathname,
      rawQuery: url.search.startsWith('?') ? url.search.slice(1) : url.search,
      bodyBytes,
      headers,
      trustedKeys,
    });

    if (!result.ok) {
      return json200({ Code: result.code, Message: result.message });
    }

    let body: Record<string, unknown>;
    try {
      body = bodyBytes.length === 0 ? {} : (JSON.parse(bodyBytes.toString('utf8')) as Record<string, unknown>);
    } catch {
      return json200({ Code: 505, Message: 'Required field cannot be empty or null' });
    }

    // Merchant code must match our account (spec 5.0 step 4 / 500).
    const sentMerchant = typeof body.MerchantCode === 'string' ? body.MerchantCode : '';
    if (env.gxMerchantCode && sentMerchant && sentMerchant !== env.gxMerchantCode) {
      return json200({ Code: 500, Message: 'Invalid merchant code.' });
    }

    try {
      const out = await fn({
        merchantCode: env.gxMerchantCode,
        body,
        bodyBytes,
        verifiedKeyId: headers.keyId,
      });
      return json200(out);
    } catch (err) {
      // Spec code 998 (temporary) — tells GX to retry SettleBet/Refund, and triggers
      // a compensating CancelWager for PlaceBet. Safer than silent failures.
      console.error('[GX callback]', req.nextUrl.pathname, err);
      return json200({ Code: 998, Message: 'System currently unable to process, please resend.' });
    }
  };
}

/** Our Ed25519 seed loaded from env. Throws if missing (fail loudly). */
export function loadOurSeed(): Buffer {
  const { gxWalletPrivateSeed } = getServerEnv();
  const seed = b64urlDecode(gxWalletPrivateSeed);
  if (!seed || seed.length !== 32) {
    throw new Error('GX_WALLET_PRIVATE_SEED missing or malformed (need 32-byte base64url seed)');
  }
  return seed;
}
