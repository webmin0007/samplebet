import { NextResponse, type NextRequest } from 'next/server';
import { getServerEnv } from '@/lib/env';
import {
  extractHeaders,
  parseTrustedKeysEnv,
  verifyIncomingRequest,
  b64urlDecode,
} from '@/lib/providers/casino/gx/signing';

// GX spec 6.6 — KeyAuth. Called by GX when they rotate THEIR key. The request is
// signed WITH THE NEW KEY, so we must:
//   1. Read X-Key-Id.
//   2. If we already trust it, answer 803.
//   3. Fetch GX's GetKey (endpoints.api/v1/Key/Get?MerchantCode=...), find the
//      entry whose KeyId equals X-Key-Id, verify this request with that key.
//   4. On success, start trusting it (add to GX_TRUSTED_PUBLIC_KEYS).
//   5. Answer 0.
//
// Since we don't yet know GX's API base URL (it comes in the boarding kit), the
// handler here does steps 1-2 and returns 800 for new keys with a clear message
// pointing the operator at what to do. Once the kit lands, add
// GX_API_BASE_URL and finish steps 3-5.

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest): Promise<NextResponse> {
  const env = getServerEnv();
  const bodyBytes = Buffer.from(await req.arrayBuffer());

  const headers = extractHeaders((name) => req.headers.get(name));
  if (!headers) {
    return NextResponse.json({ Code: 505, Message: 'Required field cannot be empty or null' }, { status: 200 });
  }

  const trustedKeys = parseTrustedKeysEnv(env.gxTrustedPublicKeys);

  // Step 2: already trust this key id → 803.
  const already = trustedKeys.find((k) => k.keyId === headers.keyId);
  if (already) {
    // Still verify so a stolen key id can't just claim "already active".
    const url = new URL(req.url);
    const result = verifyIncomingRequest({
      method: req.method,
      path: url.pathname,
      rawQuery: url.search.startsWith('?') ? url.search.slice(1) : url.search,
      bodyBytes,
      headers,
      trustedKeys: [already],
    });
    if (!result.ok) {
      return NextResponse.json({ Code: result.code, Message: result.message }, { status: 200 });
    }
    return NextResponse.json({ Code: 803, Message: 'Key is already active' }, { status: 200 });
  }

  // Step 3-5 would fetch GX's GetKey. We don't have the kit yet — tell the
  // operator what to do and ask GX to retry (they back off and retry up to hourly).
  console.warn(
    '[GX KeyAuth] New key announced:',
    headers.keyId,
    '— add it to GX_TRUSTED_PUBLIC_KEYS after verifying out of band via GX back office.'
  );

  // Return 800 so GX keeps signing with the old key. When the operator adds the
  // new key to GX_TRUSTED_PUBLIC_KEYS and GX retries, we'll answer 0.
  return NextResponse.json(
    {
      Code: 800,
      Message:
        'Key not yet trusted. Verify this key id out of band (back office / vendor message), add it to GX_TRUSTED_PUBLIC_KEYS, then GX will retry.',
    },
    { status: 200 }
  );
}

// Silence unused-imports warning for b64urlDecode: we export it for the future
// GetKey-fetch step; keep the import so adding that logic is a one-line change.
void b64urlDecode;
