import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';

export const GET = withAuth(
  async ({ req, ctx }) => {
    const { searchParams } = new URL(req.url);
    const days = Math.min(90, Math.max(1, parseInt(searchParams.get('days') || '7', 10)));
    const since = new Date(Date.now() - days * 86400000).toISOString();

    const { data, error } = await ctx.supabase
      .from('bets')
      .select('user_id, stake, status, created_at, profiles:profiles!bets_user_id_fkey(username)')
      .gte('created_at', since);

    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }

    const byUser = new Map<
      string,
      { userId: string; username: string | null; betCount: number; turnover: number }
    >();

    for (const row of (data || []) as Array<{
      user_id: string;
      stake: number | string;
      profiles: { username?: string } | { username?: string }[] | null;
    }>) {
      const prof = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
      const username = prof?.username || null;
      const existing = byUser.get(row.user_id) || {
        userId: row.user_id,
        username,
        betCount: 0,
        turnover: 0,
      };
      existing.betCount += 1;
      existing.turnover += Number(row.stake || 0);
      byUser.set(row.user_id, existing);
    }

    const rows = Array.from(byUser.values()).sort((a, b) => b.turnover - a.turnover);

    return NextResponse.json({ success: true, days, rows });
  },
  { role: 'admin' }
);
