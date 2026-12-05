import { NextResponse } from 'next/server';
import { getServerEnv } from '@/lib/env';

// GX spec 6.5 — unsigned GET. GX calls this (from their egress IPs) when we
// register a new key or rotate. We publish our ACTIVE key here, and the next
// one before we announce it.

export const dynamic = 'force-dynamic';

export function GET() {
  const { gxWalletKeyId, gxWalletPrivateSeed } = getServerEnv();

  // Derive the public key from the seed without exposing the seed. We stored
  // only the seed; derive the pub key at response time.
  if (!gxWalletKeyId || !gxWalletPrivateSeed) {
    return NextResponse.json(
      { Code: 999, Message: 'GX wallet keys not configured.', Keys: [] },
      { status: 200 }
    );
  }

  const { createPrivateKey } = require('node:crypto') as typeof import('node:crypto');

  try {
    // Reconstruct private key, then extract the 32-byte raw public half.
    const seedBuf = Buffer.from(gxWalletPrivateSeed.replace(/-/g, '+').replace(/_/g, '/') + '===', 'base64').slice(0, 32);
    const pkcs8 = Buffer.concat([Buffer.from('302e020100300506032b657004220420', 'hex'), seedBuf]);
    const priv = createPrivateKey({ key: pkcs8, format: 'der', type: 'pkcs8' });
    const spkiDer = (priv as unknown as { export: (o: object) => Buffer }).export({ type: 'spki', format: 'der' });
    const rawPub = spkiDer.slice(-32);
    const pubB64url = rawPub
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');

    return NextResponse.json(
      {
        Code: 0,
        Message: 'Successful.',
        Keys: [
          {
            KeyId: gxWalletKeyId,
            Algorithm: 'Ed25519',
            PublicKey: pubB64url,
            Status: 'ACTIVE',
          },
        ],
      },
      { status: 200 }
    );
  } catch (err) {
    console.error('[GX GetKey] failed to derive public key', err);
    return NextResponse.json(
      { Code: 999, Message: 'System has failed.', Keys: [] },
      { status: 200 }
    );
  }
}
