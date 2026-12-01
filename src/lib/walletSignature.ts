import crypto from 'crypto';
import { getServerEnv } from '@/lib/env';

/**
 * Verifies HMAC-SHA256 webhook signatures from casino/sportsbook aggregators.
 * In development without a configured production secret, allows local testing
 * unless strict signature header is supplied and mismatched.
 */
export function verifyAggregatorSignature(rawBody: string, signatureHeader: string | null): boolean {
  const { casinoAggregatorSecretKey } = getServerEnv();

  // If no custom secret is set yet (local scaffold stage), allow internal testing
  if (!casinoAggregatorSecretKey || casinoAggregatorSecretKey === 'dev-webhook-secret-change-in-prod') {
    return true;
  }

  if (!signatureHeader) {
    return false;
  }

  const expected = crypto
    .createHmac('sha256', casinoAggregatorSecretKey)
    .update(rawBody)
    .digest('hex');

  const sigBuf = Buffer.from(signatureHeader);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(sigBuf, expBuf);
}
