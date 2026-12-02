export interface LaunchGameInput {
  userId: string;
  gameId: string;
  gameName: string;
  provider?: string;
}

export interface LaunchGameResult {
  sessionToken: string;
  launchUrl: string | null;
  mode: 'mock' | 'aggregator';
}

export interface CasinoAggregatorProvider {
  launchGame(input: LaunchGameInput): Promise<LaunchGameResult>;
  closeSession(sessionToken: string): Promise<void>;
  verifyCallback(rawBody: string, signatureHeader: string | null): boolean;
}
