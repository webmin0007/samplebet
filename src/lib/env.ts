export const envConfig = {
  appMode: (process.env.NEXT_PUBLIC_APP_MODE || 'demo') as 'demo' | 'supabase',
  appUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
  liveOddsWsUrl: process.env.NEXT_PUBLIC_LIVE_ODDS_WS_URL || '',
  scoreWidgetUrl: process.env.NEXT_PUBLIC_SCORE_WIDGET_URL || 'https://score-staging.s3ven777.live',
  scoreWidgetToken: process.env.NEXT_PUBLIC_SCORE_WIDGET_TOKEN || '',
  allowDemoLogin: (process.env.NEXT_PUBLIC_ALLOW_DEMO_LOGIN || 'false').toLowerCase() === 'true',
};

export function isSupabaseConfigured(): boolean {
  const { supabaseUrl, supabaseAnonKey } = envConfig;
  return Boolean(
    supabaseUrl &&
      supabaseAnonKey &&
      !supabaseUrl.includes('your-project-id') &&
      !supabaseAnonKey.includes('your-supabase-anon-key')
  );
}

export function isLiveSupabaseActive(): boolean {
  return envConfig.appMode === 'supabase' && isSupabaseConfigured();
}

export function getServerEnv() {
  return {
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
    supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
    supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    sportsFeedWsUrl: process.env.SPORTS_FEED_WS_URL || '',
    sportsFeedApiKey: process.env.SPORTS_FEED_API_KEY || '',
    sportsFeedProvider: (process.env.SPORTS_FEED_PROVIDER || 'mock') as 'mock' | 'api',
    casinoAggregatorApiUrl: process.env.CASINO_AGGREGATOR_API_URL || '',
    casinoAggregatorMerchantId: process.env.CASINO_AGGREGATOR_MERCHANT_ID || '',
    casinoAggregatorSecretKey: process.env.CASINO_AGGREGATOR_SECRET_KEY || '',
    casinoAggregatorProvider: (process.env.CASINO_AGGREGATOR_PROVIDER || 'mock') as 'mock' | 'api',
  };
}
