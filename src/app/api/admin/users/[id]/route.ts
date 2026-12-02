import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';

export const GET = withAuth<{ id: string }>(
  async ({ ctx, params }) => {
    const userId = params.id;

    const [profileRes, walletRes, recentBetsRes, recentTxRes] = await Promise.all([
      ctx.supabase.from('profiles').select('*').eq('id', userId).single(),
      ctx.supabase.from('wallets').select('*').eq('user_id', userId).single(),
      ctx.supabase
        .from('bets')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(20),
      ctx.supabase
        .from('wallet_transactions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(20),
    ]);

    if (profileRes.error || !profileRes.data) {
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      profile: profileRes.data,
      wallet: walletRes.data || null,
      recentBets: recentBetsRes.data || [],
      recentTransactions: recentTxRes.data || [],
    });
  },
  { role: 'admin' }
);
