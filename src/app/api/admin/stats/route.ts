import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';

export const GET = withAuth(
  async ({ ctx }) => {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 3600 * 1000).toISOString();

    const [
      pendingDeposits,
      pendingWithdrawals,
      openBets,
      exposure,
      activeUsers,
      ggr24h,
    ] = await Promise.all([
      ctx.supabase.from('deposit_requests').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      ctx.supabase.from('withdrawal_requests').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      ctx.supabase.from('bets').select('id', { count: 'exact', head: true }).eq('status', 'open'),
      ctx.supabase.from('wallets').select('exposure'),
      ctx.supabase
        .from('profiles')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'active'),
      ctx.supabase
        .from('wallet_transactions')
        .select('amount, type')
        .gte('created_at', twentyFourHoursAgo)
        .in('type', ['bet_debit', 'bet_credit']),
    ]);

    const grossExposure = (exposure.data || []).reduce(
      (sum, row: { exposure: number | string }) => sum + Number(row.exposure || 0),
      0
    );

    const ggr = (ggr24h.data || []).reduce((sum, row: { amount: number | string; type: string }) => {
      const amt = Number(row.amount || 0);
      // bet_debit is negative (stake taken from user → house), bet_credit is positive payouts (house → user).
      // GGR = debit_total - credit_total = -(sum_of_negative_debits) - sum_of_positive_credits
      return sum - amt;
    }, 0);

    return NextResponse.json({
      success: true,
      stats: {
        pendingDeposits: pendingDeposits.count || 0,
        pendingWithdrawals: pendingWithdrawals.count || 0,
        openBets: openBets.count || 0,
        grossExposure: Number(grossExposure.toFixed(2)),
        activeUsers: activeUsers.count || 0,
        ggr24h: Number(ggr.toFixed(2)),
      },
    });
  },
  { role: 'admin' }
);
