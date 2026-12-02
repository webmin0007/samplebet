import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';

export const GET = withAuth(
  async ({ req, ctx }) => {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || '';
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const pageSize = Math.min(100, Math.max(10, parseInt(searchParams.get('pageSize') || '25', 10)));
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    let query = ctx.supabase
      .from('withdrawal_requests')
      .select(
        '*, profiles:profiles!withdrawal_requests_user_id_fkey(username,email,phone), withdrawal_accounts:withdrawal_accounts!withdrawal_requests_account_id_fkey(*)',
        { count: 'exact' }
      )
      .order('created_at', { ascending: false })
      .range(from, to);

    if (status) query = query.eq('status', status);

    const { data, count, error } = await query;
    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      withdrawals: data || [],
      total: count || 0,
      page,
      pageSize,
    });
  },
  { role: 'admin' }
);
