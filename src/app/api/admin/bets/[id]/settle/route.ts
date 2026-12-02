import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';

export const POST = withAuth<{ id: string }>(
  async ({ req, ctx, params }) => {
    let body: { outcome?: string };
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ success: false, message: 'Invalid JSON' }, { status: 400 });
    }

    if (!body.outcome || !['won', 'lost', 'void'].includes(body.outcome)) {
      return NextResponse.json(
        { success: false, message: 'outcome must be one of won, lost, void' },
        { status: 400 }
      );
    }

    const { data, error } = await ctx.supabase.rpc('settle_bet', {
      p_bet_id: params.id,
      p_outcome: body.outcome,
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
