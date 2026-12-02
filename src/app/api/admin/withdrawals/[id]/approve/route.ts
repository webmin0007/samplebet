import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';

export const POST = withAuth<{ id: string }>(
  async ({ ctx, params }) => {
    const { data, error } = await ctx.supabase.rpc('approve_withdrawal', {
      p_withdrawal_id: params.id,
      p_admin_id: ctx.user.id,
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
