import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';

export const GET = withAuth(async ({ ctx }) => {
  const { data, error } = await ctx.supabase
    .from('responsible_gambling_limits')
    .select('*')
    .eq('user_id', ctx.user.id)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
  return NextResponse.json({ success: true, limits: data || null });
});

interface SetLimitsBody {
  depositLimitDaily?: number | null;
  depositLimitWeekly?: number | null;
  depositLimitMonthly?: number | null;
  stakeLimitPerBet?: number | null;
  sessionTimeoutMinutes?: number | null;
  selfExclusionUntil?: string | null;
}

export const POST = withAuth(async ({ req, ctx }) => {
  let body: SetLimitsBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, message: 'Invalid JSON' }, { status: 400 });
  }

  const { data, error } = await ctx.supabase.rpc('set_responsible_gambling_limits', {
    p_deposit_limit_daily: body.depositLimitDaily ?? null,
    p_deposit_limit_weekly: body.depositLimitWeekly ?? null,
    p_deposit_limit_monthly: body.depositLimitMonthly ?? null,
    p_stake_limit_per_bet: body.stakeLimitPerBet ?? null,
    p_session_timeout_minutes: body.sessionTimeoutMinutes ?? null,
    p_self_exclusion_until: body.selfExclusionUntil ?? null,
  });

  if (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
  return NextResponse.json(data, { status: data?.success ? 200 : 400 });
});
