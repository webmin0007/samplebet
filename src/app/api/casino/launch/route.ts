import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';
import { getCasinoProvider } from '@/lib/providers/casino';

interface LaunchRequest {
  gameId: string;
  gameName: string;
  provider?: string;
}

export const POST = withAuth(async ({ req, ctx }) => {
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

  const casino = getCasinoProvider();
  const launch = await casino.launchGame({
    userId: ctx.user.id,
    gameId: body.gameId,
    gameName: body.gameName,
    provider: body.provider,
  });

  const { error: insErr } = await ctx.supabase.from('casino_sessions').insert({
    user_id: ctx.user.id,
    game_id: body.gameId,
    game_name: body.gameName,
    provider: body.provider || 'Aggregator',
    session_token: launch.sessionToken,
    status: 'active',
  });

  if (insErr) {
    return NextResponse.json(
      { success: false, message: insErr.message },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    mode: launch.mode,
    sessionToken: launch.sessionToken,
    gameId: body.gameId,
    gameName: body.gameName,
    provider: body.provider || 'Aggregator',
    launchUrl: launch.launchUrl,
  });
});
