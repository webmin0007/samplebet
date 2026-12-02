import crypto from 'crypto';
import { verifyAggregatorSignature } from '@/lib/walletSignature';
import type {
  CasinoAggregatorProvider,
  LaunchGameInput,
  LaunchGameResult,
} from './types';

export class MockCasinoProvider implements CasinoAggregatorProvider {
  async launchGame(input: LaunchGameInput): Promise<LaunchGameResult> {
    const sessionToken = crypto.randomBytes(24).toString('hex');
    const launchUrl = input.gameId.toLowerCase().includes('aviator') ? '/aviator' : null;
    return { sessionToken, launchUrl, mode: 'mock' };
  }

  async closeSession(_sessionToken: string): Promise<void> {
    // Mock provider has no upstream session to close.
  }

  verifyCallback(rawBody: string, signatureHeader: string | null): boolean {
    return verifyAggregatorSignature(rawBody, signatureHeader);
  }
}
