import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';

// Parent pulls credit back from direct child.
// Only works on credit_balance (not user wallets — withdrawals are separate).
export const POST = withAuth(
  async ({ req, ctx }) => {
    const body = await req.json();
    const { from_user_id, amount, note } = body || {};

    if (!from_user_id || typeof from_user_id !== 'string') {
      return NextResponse.json({ success: false, message: 'from_user_id is required' }, { status: 400 });
    }
    if (!amount || typeof amount !== 'number' || amount <= 0) {
      return NextResponse.json({ success: false, message: 'amount must be positive' }, { status: 400 });
    }

    const { supabase, profile } = ctx;

    const { data, error } = await supabase.rpc('reclaim_credit', {
      p_parent_id: profile.id,
      p_child_id: from_user_id,
      p_amount: amount,
      p_note: note || '',
    });

    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }

    const result = data as { success: boolean; message?: string; code?: string; from_balance?: number; to_balance?: number };
    if (!result?.success) {
      return NextResponse.json(
        { success: false, message: result?.message || 'Reclaim failed', code: result?.code },
        { status: 400 }
      );
    }

    await supabase.from('admin_audit_log').insert({
      actor_id: profile.id,
      action: 'reclaim_credit',
      target_type: 'profile',
      target_id: from_user_id,
      metadata: { amount, note: note || null, from_balance: result.from_balance, to_balance: result.to_balance },
    });

    return NextResponse.json({
      success: true,
      parent_balance: result.to_balance,
      child_balance: result.from_balance,
    });
  },
  { role: 'agent' }
);
