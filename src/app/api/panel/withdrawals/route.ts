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

    const { supabase, profile } = ctx;

    const { data: downline } = await supabase.rpc('get_downline_ids', { p_user_id: profile.id });
    const ids = (downline || []).map((r: { id: string }) => r.id);

    const isAdmin = profile.role === 'admin' || profile.role === 'super_admin';

    let query = supabase
      .from('withdrawal_requests')
      .select(
        `id, user_id, account_id, amount, status, created_at, processed_at,
         profiles:profiles!withdrawal_requests_user_id_fkey(username, email, phone),
         withdrawal_accounts(method, provider_option, account_number, holder_name, bank_name)`,
        { count: 'exact' }
      )
      .order('created_at', { ascending: false })
      .range(from, to);

    if (!isAdmin) {
      if (ids.length === 0) {
        return NextResponse.json({ success: true, withdrawals: [], total: 0, page, pageSize });
      }
      query = query.in('user_id', ids);
    }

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
  { role: 'agent' }
);
