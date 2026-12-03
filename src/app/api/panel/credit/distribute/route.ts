import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';

// Parent distributes credit to their direct child.
// If child is a 'user', the credit flows into their wallet balance (deposit).
// Otherwise, it increases the child's credit_balance (for further distribution).
export const POST = withAuth(
  async ({ req, ctx }) => {
    const body = await req.json();
    const { to_user_id, amount, note } = body || {};

    if (!to_user_id || typeof to_user_id !== 'string') {
      return NextResponse.json({ success: false, message: 'to_user_id is required' }, { status: 400 });
    }
    if (!amount || typeof amount !== 'number' || amount <= 0) {
      return NextResponse.json({ success: false, message: 'amount must be positive' }, { status: 400 });
    }

    const { supabase, profile } = ctx;

    const { data, error } = await supabase.rpc('distribute_credit', {
      p_from_id: profile.id,
      p_to_id: to_user_id,
      p_amount: amount,
      p_note: note || '',
    });

    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }

    const result = data as { success: boolean; message?: string; code?: string; from_balance?: number; to_balance?: number };
    if (!result?.success) {
      return NextResponse.json(
        { success: false, message: result?.message || 'Transfer failed', code: result?.code },
        { status: 400 }
      );
    }

    // Audit log
    await supabase.from('admin_audit_log').insert({
      actor_id: profile.id,
      action: 'distribute_credit',
      target_type: 'profile',
      target_id: to_user_id,
      metadata: { amount, note: note || null, from_balance: result.from_balance, to_balance: result.to_balance },
    });

    return NextResponse.json({
      success: true,
      from_balance: result.from_balance,
      to_balance: result.to_balance,
    });
  },
  { role: 'agent' }
);
