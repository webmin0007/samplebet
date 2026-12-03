import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';

export const GET = withAuth<{ id: string }>(
  async ({ ctx, params }) => {
    const { supabase, profile } = ctx;
    const targetId = params.id;

    // Verify target is in caller's downline (or caller is admin)
    const isAdmin = profile.role === 'admin' || profile.role === 'super_admin';
    if (!isAdmin) {
      const { data: isDescendant } = await supabase.rpc('is_ancestor_of', {
        p_ancestor: profile.id,
        p_descendant: targetId,
      });
      if (!isDescendant) {
        return NextResponse.json(
          { success: false, message: 'User is not in your downline' },
          { status: 403 }
        );
      }
    }

    const [profileRes, walletRes, betsRes, txRes] = await Promise.all([
      supabase
        .from('profiles')
        .select('id, username, full_name, email, phone, role, status, created_at, credit_balance, commission_pct, parent_id')
        .eq('id', targetId)
        .single(),
      supabase
        .from('wallets')
        .select('balance, exposure, bonus_balance, currency')
        .eq('user_id', targetId)
        .maybeSingle(),
      supabase
        .from('bets')
        .select('id, match_title, market_label, bet_type, odds, stake, status, created_at')
        .eq('user_id', targetId)
        .order('created_at', { ascending: false })
        .limit(10),
      supabase
        .from('wallet_transactions')
        .select('id, amount, type, description, balance_after, created_at')
        .eq('user_id', targetId)
        .order('created_at', { ascending: false })
        .limit(10),
    ]);

    if (profileRes.error || !profileRes.data) {
      return NextResponse.json({ success: false, message: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      profile: profileRes.data,
      wallet: walletRes.data || null,
      recentBets: betsRes.data || [],
      recentTransactions: txRes.data || [],
    });
  },
  { role: 'agent' }
);
