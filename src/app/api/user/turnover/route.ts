import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';

export const GET = withAuth(async ({ req, ctx }) => {
  const { searchParams } = new URL(req.url);
  const from = searchParams.get('from');
  const to = searchParams.get('to');

  let query = ctx.supabase
    .from('bets')
    .select('id, match_title, market_label, bet_type, stake, potential_profit, status, created_at')
    .eq('user_id', ctx.user.id)
    .order('created_at', { ascending: false });

  if (from) query = query.gte('created_at', from);
  if (to) query = query.lte('created_at', `${to}T23:59:59`);

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }

  const rows = (data || []).map((b) => ({
    id: b.id,
    matchTitle: b.match_title,
    marketLabel: b.market_label,
    type: b.bet_type,
    amount: Number(b.stake),
    status: b.status,
    createdAt: b.created_at,
  }));

  const totalTurnover = rows.reduce((sum, r) => sum + r.amount, 0);

  return NextResponse.json({
    success: true,
    rows,
    totalTurnover: Number(totalTurnover.toFixed(2)),
  });
});
