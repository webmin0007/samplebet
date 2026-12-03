import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';

// Returns hierarchy stats, turnover series, credit balance for the authenticated panel user.
// Any role >= agent can hit this; the data is automatically scoped to their downline.
export const GET = withAuth(
  async ({ ctx }) => {
    const { supabase, profile } = ctx;

    // Fetch credit balance + role for this user
    const { data: me } = await supabase
      .from('profiles')
      .select('credit_balance, role, commission_pct')
      .eq('id', profile.id)
      .single();

    // Aggregate downline stats
    const { data: statsResult, error: statsErr } = await supabase.rpc('get_downline_stats', {
      p_user_id: profile.id,
    });

    if (statsErr) {
      return NextResponse.json(
        { success: false, message: statsErr.message },
        { status: 500 }
      );
    }

    // Turnover series (last 7 days)
    const { data: series } = await supabase.rpc('get_downline_turnover_series', {
      p_user_id: profile.id,
      p_days: 7,
    });

    return NextResponse.json({
      success: true,
      role: me?.role || profile.role,
      credit_balance: me?.role === 'super_admin' ? null : Number(me?.credit_balance || 0),
      commission_pct: Number(me?.commission_pct || 0),
      stats: statsResult,
      turnover: (series || []).map((row: { day: string; turnover: number; bet_count: number }) => ({
        day: row.day,
        turnover: Number(row.turnover),
        bet_count: Number(row.bet_count),
      })),
    });
  },
  { role: 'agent' }
);
