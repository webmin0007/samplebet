import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';

export const GET = withAuth(
  async ({ ctx }) => {
    const { data, error } = await ctx.supabase
      .from('wallets')
      .select('user_id, balance, exposure, bonus_balance, profiles:profiles!wallets_user_id_fkey(username)')
      .gt('exposure', 0)
      .order('exposure', { ascending: false })
      .limit(100);

    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }

    const rows = (data || []).map(
      (row: {
        user_id: string;
        balance: number | string;
        exposure: number | string;
        bonus_balance: number | string;
        profiles: { username?: string } | { username?: string }[] | null;
      }) => {
        const prof = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
        return {
          userId: row.user_id,
          username: prof?.username || null,
          balance: Number(row.balance || 0),
          exposure: Number(row.exposure || 0),
          bonusBalance: Number(row.bonus_balance || 0),
        };
      }
    );

    return NextResponse.json({ success: true, rows });
  },
  { role: 'admin' }
);
