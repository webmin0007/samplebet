import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';

export const GET = withAuth(
  async ({ ctx }) => {
    const { supabase, profile } = ctx;

    const { data, error } = await supabase
      .from('credit_transfers')
      .select('id, from_user_id, to_user_id, amount, direction, note, created_at, from_balance_after, to_balance_after')
      .or(`from_user_id.eq.${profile.id},to_user_id.eq.${profile.id}`)
      .order('created_at', { ascending: false })
      .limit(200);

    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }

    const userIds = Array.from(
      new Set(
        (data || []).flatMap((t) => [t.from_user_id, t.to_user_id].filter(Boolean) as string[])
      )
    );
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, username, role')
      .in('id', userIds);
    const pm = new Map((profiles || []).map((p) => [p.id, p]));

    return NextResponse.json({
      success: true,
      transfers: (data || []).map((t) => ({
        ...t,
        amount: Number(t.amount),
        from_username: t.from_user_id ? pm.get(t.from_user_id)?.username : null,
        to_username: t.to_user_id ? pm.get(t.to_user_id)?.username : null,
        from_role: t.from_user_id ? pm.get(t.from_user_id)?.role : null,
        to_role: t.to_user_id ? pm.get(t.to_user_id)?.role : null,
        is_outgoing: t.from_user_id === profile.id,
      })),
    });
  },
  { role: 'agent' }
);
