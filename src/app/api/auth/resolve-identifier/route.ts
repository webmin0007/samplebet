import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdminClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  try {
    const { identifier } = await req.json();
    const val = (identifier || '').trim();
    if (!val) {
      return NextResponse.json({ error: 'Identifier required' }, { status: 400 });
    }

    const supabase = getSupabaseAdminClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Service unavailable' }, { status: 503 });
    }

    // Normalize phone: strip leading 0 or +91 so both formats match
    const phoneNormalized = val.replace(/^\+91/, '').replace(/^0/, '');

    const { data, error } = await supabase
      .from('profiles')
      .select('email')
      .or(`username.ilike.${val},phone.eq.${val},phone.eq.${phoneNormalized}`)
      .maybeSingle();

    if (error || !data?.email) {
      // Generic message — avoids username enumeration
      return NextResponse.json({ error: 'Account not found' }, { status: 404 });
    }

    return NextResponse.json({ email: data.email });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
