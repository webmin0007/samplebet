import crypto from 'crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { verifyAggregatorSignature } from '@/lib/walletSignature';

const SECRET = 'super-secret-webhook-key';

function sign(body: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(body).digest('hex');
}

describe('verifyAggregatorSignature', () => {
  const originalSecret = process.env.CASINO_AGGREGATOR_SECRET_KEY;

  beforeEach(() => {
    process.env.CASINO_AGGREGATOR_SECRET_KEY = SECRET;
  });

  afterEach(() => {
    process.env.CASINO_AGGREGATOR_SECRET_KEY = originalSecret;
  });

  it('accepts a correctly signed body', () => {
    const body = JSON.stringify({ userId: 'u1', amount: 100 });
    expect(verifyAggregatorSignature(body, sign(body, SECRET))).toBe(true);
  });

  it('rejects a body with a mismatched signature', () => {
    const body = JSON.stringify({ userId: 'u1', amount: 100 });
    expect(verifyAggregatorSignature(body, sign(body, 'wrong'))).toBe(false);
  });

  it('rejects a body with no signature header when secret is configured', () => {
    const body = JSON.stringify({ userId: 'u1', amount: 100 });
    expect(verifyAggregatorSignature(body, null)).toBe(false);
  });

  it('rejects a signature of mismatched length (constant-time safe path)', () => {
    const body = JSON.stringify({ userId: 'u1', amount: 100 });
    expect(verifyAggregatorSignature(body, 'abc123')).toBe(false);
  });

  it('allows unsigned requests when the secret is not configured (dev fallback)', () => {
    delete process.env.CASINO_AGGREGATOR_SECRET_KEY;
    expect(verifyAggregatorSignature('{}', null)).toBe(true);
  });

  it('allows unsigned requests when the secret equals the dev placeholder', () => {
    process.env.CASINO_AGGREGATOR_SECRET_KEY = 'dev-webhook-secret-change-in-prod';
    expect(verifyAggregatorSignature('{}', null)).toBe(true);
  });
});
