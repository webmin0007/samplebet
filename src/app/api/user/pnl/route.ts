import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';

export const GET = withAuth(async ({ req, ctx }) => {
  const { searchParams } = new URL(req.url);
  const from = searchParams.get('from');
  const to = searchParams.get('to');

  let query = ctx.supabase
    .from('bets')
    .select('match_title, market_label, bet_type, odds, stake, potential_profit, liability, status, created_at, settled_at')
    .eq('user_id', ctx.user.id)
    .in('status', ['won', 'lost', 'void'])
    .order('settled_at', { ascending: false });

  if (from) query = query.gte('settled_at', from);
  if (to) query = query.lte('settled_at', `${to}T23:59:59`);

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }

  const rows = (data || []).map((b) => {
    const stake = Number(b.stake);
    const profit = Number(b.potential_profit);
    const liability = Number(b.liability);
    let pnl = 0;
    if (b.status === 'won') pnl = profit;
    else if (b.status === 'lost') pnl = -liability;
    // void -> 0
    return {
      matchTitle: b.match_title,
      marketLabel: b.market_label,
      type: b.bet_type,
      odds: Number(b.odds),
      stake,
      status: b.status,
      pnl,
      settledAt: b.settled_at,
    };
  });

  const total = rows.reduce((sum, r) => sum + r.pnl, 0);

  return NextResponse.json({ success: true, rows, total: Number(total.toFixed(2)) });
});
