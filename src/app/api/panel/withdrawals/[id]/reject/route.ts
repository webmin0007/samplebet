import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';

export const POST = withAuth<{ id: string }>(
  async ({ req, ctx, params }) => {
    const body = await req.json().catch(() => ({}));
    const reason: string = body.reason || '';

    const { data, error } = await ctx.supabase.rpc('panel_reject_withdrawal', {
      p_withdrawal_id: params.id,
      p_actor_id: ctx.user.id,
      p_reason: reason,
    });

    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }
    return NextResponse.json(data, { status: data?.success ? 200 : 400 });
  },
  { role: 'agent' }
);
