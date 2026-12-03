import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';

export const GET = withAuth(
  async ({ req, ctx }) => {
    const url = new URL(req.url);
    const status = url.searchParams.get('status');
    const limit = Math.min(Number(url.searchParams.get('limit') || 50), 200);

    const { supabase, profile } = ctx;

    const { data: downline } = await supabase.rpc('get_downline_ids', { p_user_id: profile.id });
    const ids = (downline || []).map((r: { id: string }) => r.id);
    if (ids.length === 0) {
      return NextResponse.json({ success: true, bets: [] });
    }

    let query = supabase
      .from('bets')
      .select(
        'id, user_id, match_title, market_label, selection_name, bet_type, odds, stake, potential_profit, liability, status, created_at, settled_at'
      )
      .in('user_id', ids)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (status) query = query.eq('status', status);

    const { data: bets, error } = await query;
    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }

    // Attach username
    const userIds = Array.from(new Set((bets || []).map((b) => b.user_id)));
    const { data: users } = await supabase
      .from('profiles')
      .select('id, username')
      .in('id', userIds);
    const userMap = new Map((users || []).map((u) => [u.id, u.username]));

    return NextResponse.json({
      success: true,
      bets: (bets || []).map((b) => ({ ...b, username: userMap.get(b.user_id) })),
    });
  },
  { role: 'agent' }
);
