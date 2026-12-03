import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';

const VALID_STATUSES = ['active', 'suspended', 'blocked'];

export const POST = withAuth<{ id: string }>(
  async ({ req, ctx, params }) => {
    const body = await req.json().catch(() => ({}));
    const status: string = body.status || '';

    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { success: false, message: 'Invalid status. Use active, suspended, or blocked.' },
        { status: 400 }
      );
    }

    const { supabase, profile } = ctx;
    const targetId = params.id;

    // Verify target is in caller's downline (or caller is admin)
    const isAdmin = profile.role === 'admin' || profile.role === 'super_admin';
    if (!isAdmin) {
      const { data: isDescendant } = await supabase.rpc('is_ancestor_of', {
        p_ancestor: profile.id,
        p_descendant: targetId,
      });
      if (!isDescendant) {
        return NextResponse.json(
          { success: false, message: 'User is not in your downline' },
          { status: 403 }
        );
      }
    }

    const { error } = await supabase
      .from('profiles')
      .update({ status })
      .eq('id', targetId);

    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }

    await supabase.from('admin_audit_log').insert({
      actor_id: profile.id,
      action: 'panel_set_user_status',
      target_type: 'profile',
      target_id: targetId,
      metadata: { status },
    });

    return NextResponse.json({ success: true, status });
  },
  { role: 'agent' }
);
