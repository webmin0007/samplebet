import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';
import { roleLevel } from '@/lib/auth/rbac';

const ALLOWED_ROLES = new Set(['admin', 'master', 'agent', 'user']);

// Creates a new downline account (auth.users + profile + wallet + hierarchy linkage).
// The creator's role must outrank the requested role.
export const POST = withAuth(
  async ({ req, ctx }) => {
    const body = await req.json();
    const { role, username, email, password, phone, commissionPct } = body || {};

    if (!ALLOWED_ROLES.has(role)) {
      return NextResponse.json({ success: false, message: 'Invalid role' }, { status: 400 });
    }
    if (!username || !email || !password) {
      return NextResponse.json(
        { success: false, message: 'username, email and password are required' },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { success: false, message: 'Password must be at least 6 characters' },
        { status: 400 }
      );
    }

    const { supabase, profile } = ctx;

    if (roleLevel(profile.role) <= roleLevel(role)) {
      return NextResponse.json(
        { success: false, message: 'Cannot create equal or higher role' },
        { status: 403 }
      );
    }

    // Create auth user (service role key)
    const { data: created, error: createErr } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        username,
        full_name: username,
        phone: phone || '',
      },
    });

    if (createErr || !created.user) {
      return NextResponse.json(
        { success: false, message: createErr?.message || 'Auth user create failed' },
        { status: 400 }
      );
    }

    // The handle_new_user trigger created the profile + wallet; now link hierarchy
    const { data: linkResult, error: linkErr } = await supabase.rpc('link_downline_profile', {
      p_parent_id: profile.id,
      p_child_id: created.user.id,
      p_role: role,
      p_commission_pct: commissionPct || 0,
    });

    if (linkErr || !(linkResult as { success: boolean })?.success) {
      // Rollback: delete the auth user we just created
      await supabase.auth.admin.deleteUser(created.user.id);
      return NextResponse.json(
        {
          success: false,
          message:
            linkErr?.message ||
            (linkResult as { message?: string })?.message ||
            'Hierarchy linkage failed',
        },
        { status: 400 }
      );
    }

    await supabase.from('admin_audit_log').insert({
      actor_id: profile.id,
      action: 'create_downline',
      target_type: 'profile',
      target_id: created.user.id,
      metadata: { role, username, email, commission_pct: commissionPct || 0 },
    });

    return NextResponse.json({
      success: true,
      user_id: created.user.id,
      username,
      role,
    });
  },
  { role: 'agent' }
);
