import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';

export const POST = withAuth<{ id: string }>(
  async ({ req, ctx, params }) => {
    let body: { reason?: string } = {};
    try {
      body = await req.json();
    } catch {
      // body is optional
    }

    const { data, error } = await ctx.supabase.rpc('reject_withdrawal', {
      p_withdrawal_id: params.id,
      p_admin_id: ctx.user.id,
      p_reason: body.reason || '',
    });

    if (error) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 500 }
      );
    }
    return NextResponse.json(data, { status: data?.success ? 200 : 400 });
  },
  { role: 'admin' }
);
