import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';

interface ProfileRow {
  id: string;
  username: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  role: string;
  parent_id: string | null;
  credit_balance: number | string;
  commission_pct: number | string;
  status: string;
  created_at: string;
}

interface WalletRow {
  user_id: string;
  balance: number | string;
  exposure: number | string;
}

// List downline members.
// ?depth=direct (default) — only direct children
// ?depth=all                — entire subtree
// ?role=agent               — filter by role
export const GET = withAuth(
  async ({ req, ctx }) => {
    const url = new URL(req.url);
    const depth = url.searchParams.get('depth') || 'direct';
    const roleFilter = url.searchParams.get('role');

    const { supabase, profile } = ctx;

    let ids: string[] = [];

    if (depth === 'direct') {
      const { data: children } = await supabase
        .from('profiles')
        .select('id')
        .eq('parent_id', profile.id);
      ids = (children || []).map((r: { id: string }) => r.id);
    } else {
      const { data: downline } = await supabase.rpc('get_downline_ids', { p_user_id: profile.id });
      ids = (downline || []).map((r: { id: string }) => r.id);
    }

    if (ids.length === 0) {
      return NextResponse.json({ success: true, members: [] });
    }

    let query = supabase
      .from('profiles')
      .select('id, username, full_name, email, phone, role, parent_id, credit_balance, commission_pct, status, created_at')
      .in('id', ids)
      .order('created_at', { ascending: false });

    if (roleFilter) {
      query = query.eq('role', roleFilter);
    }

    const { data: members, error } = await query;
    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }

    // Fetch wallet info in one pass
    const { data: wallets } = await supabase
      .from('wallets')
      .select('user_id, balance, exposure')
      .in('user_id', ids);

    const walletMap = new Map<string, WalletRow>();
    (wallets || []).forEach((w) => walletMap.set(w.user_id, w as WalletRow));

    const enriched = (members as ProfileRow[]).map((m) => {
      const w = walletMap.get(m.id);
      return {
        ...m,
        credit_balance: Number(m.credit_balance),
        commission_pct: Number(m.commission_pct),
        wallet_balance: w ? Number(w.balance) : 0,
        wallet_exposure: w ? Number(w.exposure) : 0,
      };
    });

    return NextResponse.json({ success: true, members: enriched });
  },
  { role: 'agent' }
);
