import crypto from 'crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { parseSignedWebhook } from '@/lib/apiHelpers';

const SECRET = 'webhook-secret-for-tests';

describe('parseSignedWebhook', () => {
  const original = process.env.CASINO_AGGREGATOR_SECRET_KEY;

  beforeEach(() => {
    process.env.CASINO_AGGREGATOR_SECRET_KEY = SECRET;
  });

  afterEach(() => {
    process.env.CASINO_AGGREGATOR_SECRET_KEY = original;
  });

  const sign = (body: string) =>
    crypto.createHmac('sha256', SECRET).update(body).digest('hex');

  it('returns parsed payload for a correctly signed JSON body', async () => {
    const body = JSON.stringify({ userId: 'u1', amount: 100 });
    const req = new Request('http://localhost/api/wallet/debit', {
      method: 'POST',
      body,
      headers: { 'x-signature': sign(body), 'content-type': 'application/json' },
    });
    const result = await parseSignedWebhook<{ userId: string; amount: number }>(req);
    expect(result.ok).toBe(true);
    expect(result.payload).toEqual({ userId: 'u1', amount: 100 });
  });

  it('returns INVALID_SIGNATURE when signature header is missing', async () => {
    const req = new Request('http://localhost/api/wallet/debit', {
      method: 'POST',
      body: '{}',
    });
    const result = await parseSignedWebhook(req);
    expect(result.ok).toBe(false);
    expect(result.errorResponse?.status).toBe(401);
  });

  it('returns INVALID_JSON when body is not valid JSON despite good signature', async () => {
    const body = 'not-json-at-all';
    const req = new Request('http://localhost/api/wallet/debit', {
      method: 'POST',
      body,
      headers: { 'x-signature': sign(body) },
    });
    const result = await parseSignedWebhook(req);
    expect(result.ok).toBe(false);
    expect(result.errorResponse?.status).toBe(400);
  });

  it('supports x-hub-signature-256 header as fallback', async () => {
    const body = JSON.stringify({ userId: 'u2' });
    const req = new Request('http://localhost/api/wallet/credit', {
      method: 'POST',
      body,
      headers: { 'x-hub-signature-256': sign(body) },
    });
    const result = await parseSignedWebhook<{ userId: string }>(req);
    expect(result.ok).toBe(true);
    expect(result.payload?.userId).toBe('u2');
  });
});
