import { NextResponse } from 'next/server';
import { envConfig, isLiveSupabaseActive, isSupabaseConfigured, getServerEnv } from '@/lib/env';

export async function GET() {
  const serverEnv = getServerEnv();
  return NextResponse.json({
    ok: true,
    service: 'reddy66-backend',
    mode: isLiveSupabaseActive() ? 'supabase' : 'demo',
    configured: {
      supabase: isSupabaseConfigured(),
      supabaseAdminKey: Boolean(serverEnv.supabaseServiceRoleKey),
      liveOddsWs: Boolean(envConfig.liveOddsWsUrl || serverEnv.sportsFeedWsUrl),
      casinoAggregator: Boolean(serverEnv.casinoAggregatorApiUrl),
    },
    timestamp: new Date().toISOString(),
  });
}
