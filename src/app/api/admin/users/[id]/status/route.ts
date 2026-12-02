import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';

export const POST = withAuth<{ id: string }>(
  async ({ req, ctx, params }) => {
    let body: { status?: string };
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ success: false, message: 'Invalid JSON' }, { status: 400 });
    }

    if (!body.status || !['active', 'suspended', 'blocked'].includes(body.status)) {
      return NextResponse.json(
        { success: false, message: 'status must be one of active, suspended, blocked' },
        { status: 400 }
      );
    }

    const { data, error } = await ctx.supabase.rpc('admin_set_user_status', {
      p_user_id: params.id,
      p_status: body.status,
      p_admin_id: ctx.user.id,
    });

    if (error) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 500 }
      );
    }
    const code = data?.success ? 200 : 400;
    return NextResponse.json(data, { status: code });
  },
  { role: 'admin' }
);
