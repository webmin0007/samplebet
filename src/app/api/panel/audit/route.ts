import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';

export const GET = withAuth(
  async ({ ctx }) => {
    const { supabase, profile } = ctx;

    const { data, error } = await supabase
      .from('admin_audit_log')
      .select('*')
      .eq('actor_id', profile.id)
      .order('created_at', { ascending: false })
      .limit(200);

    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, entries: data || [] });
  },
  { role: 'agent' }
);
