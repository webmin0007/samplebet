import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { getServerEnv } from '@/lib/env';
import { getSupabaseAdminClient, getUserFromAuthHeader } from '@/lib/supabase/server';

interface LaunchRequest {
  gameId: string;
  gameName: string;
  provider?: string;
}

/**
 * POST /api/casino/launch
 * Creates a seamless wallet session token and prepares the iframe launch URL
 * for providers like Mac88, Spribe Aviator, JILI, AE Sexy, Evolution.
 */
export async function POST(req: Request) {
  let body: LaunchRequest;
  try {
    body = (await req.json()) as LaunchRequest;
  } catch {
    return NextResponse.json({ success: false, message: 'Invalid JSON' }, { status: 400 });
  }

  if (!body.gameId || !body.gameName) {
    return NextResponse.json(
      { success: false, message: 'gameId and gameName are required' },
      { status: 400 }
    );
  }

  const sessionToken = crypto.randomBytes(24).toString('hex');
  const provider = body.provider || 'Aggregator';
  const serverEnv = getServerEnv();
  const admin = getSupabaseAdminClient();
  const user = await getUserFromAuthHeader(req.headers.get('authorization'));

  if (admin && user) {
    await admin.from('casino_sessions').insert({
      user_id: user.id,
      game_id: body.gameId,
      game_name: body.gameName,
      provider,
      session_token: sessionToken,
      status: 'active',
    });
  }

  // If real Casino Aggregator URL & Merchant ID are configured, generate upstream URL here
  if (serverEnv.casinoAggregatorApiUrl && serverEnv.casinoAggregatorMerchantId) {
    return NextResponse.json({
      success: true,
      mode: 'aggregator',
      sessionToken,
      gameId: body.gameId,
      gameName: body.gameName,
      provider,
      launchUrl: `${serverEnv.casinoAggregatorApiUrl}/launch?merchant=${encodeURIComponent(
        serverEnv.casinoAggregatorMerchantId
      )}&game=${encodeURIComponent(body.gameId)}&token=${sessionToken}`,
    });
  }

  // Simulated / Demo fallback
  return NextResponse.json({
    success: true,
    mode: 'demo',
    sessionToken,
    gameId: body.gameId,
    gameName: body.gameName,
    provider,
    launchUrl: body.gameId.toLowerCase().includes('aviator') ? '/aviator' : null,
  });
}
