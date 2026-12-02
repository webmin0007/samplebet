import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';

export const POST = withAuth<{ id: string }>(
  async ({ req, ctx, params }) => {
    let body: { delta?: number; reason?: string };
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ success: false, message: 'Invalid JSON' }, { status: 400 });
    }

    const delta = Number(body.delta);
    if (!Number.isFinite(delta) || delta === 0) {
      return NextResponse.json(
        { success: false, message: 'delta must be a non-zero number' },
        { status: 400 }
      );
    }

    const { data, error } = await ctx.supabase.rpc('admin_adjust_balance', {
      p_user_id: params.id,
      p_delta: delta,
      p_reason: body.reason || 'Manual admin adjustment',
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
