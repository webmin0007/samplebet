import crypto from 'crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MockCasinoProvider } from '@/lib/providers/casino/mock-provider';

describe('MockCasinoProvider', () => {
  const provider = new MockCasinoProvider();
  const originalSecret = process.env.CASINO_AGGREGATOR_SECRET_KEY;

  beforeEach(() => {
    delete process.env.CASINO_AGGREGATOR_SECRET_KEY;
  });

  afterEach(() => {
    process.env.CASINO_AGGREGATOR_SECRET_KEY = originalSecret;
  });

  it('launchGame returns a session token and mock mode', async () => {
    const result = await provider.launchGame({
      userId: 'u1',
      gameId: 'spribe-aviator',
      gameName: 'Aviator',
    });
    expect(result.sessionToken).toMatch(/^[a-f0-9]{48}$/);
    expect(result.mode).toBe('mock');
    expect(result.launchUrl).toBe('/aviator');
  });

  it('launchGame returns null launchUrl for non-aviator games', async () => {
    const result = await provider.launchGame({
      userId: 'u1',
      gameId: 'mac88-andarbahar',
      gameName: 'Andar Bahar',
    });
    expect(result.launchUrl).toBeNull();
  });

  it('verifyCallback accepts unsigned payloads when no secret is configured', () => {
    expect(provider.verifyCallback('{}', null)).toBe(true);
  });

  it('verifyCallback enforces the signature when a secret is configured', () => {
    process.env.CASINO_AGGREGATOR_SECRET_KEY = 'test-secret-key';
    const body = JSON.stringify({ userId: 'u1' });
    const sig = crypto.createHmac('sha256', 'test-secret-key').update(body).digest('hex');
    expect(provider.verifyCallback(body, sig)).toBe(true);
    expect(provider.verifyCallback(body, 'invalid-sig-same-length-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx')).toBe(false);
  });
});
