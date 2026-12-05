import { requireAdminClient } from '@/lib/apiHelpers';
import { createSignedCallback } from '@/lib/providers/casino/gx/handler';
import { balanceFieldsFromRupees, GX_CURRENCY } from '@/lib/providers/casino/gx/money';

// GX spec 6.1 — GetBalance. Called before real-money launches, when games load,
// and during onboarding probes. Never retried. The onboarding probe uses
// PlayerId "gx_probe_nobody" with empty Currency — answer 0 or 504.

const PROBE_PLAYER_ID = 'gx_probe_nobody';

export const POST = createSignedCallback(async ({ body }) => {
  const playerId = typeof body.PlayerId === 'string' ? body.PlayerId : '';
  if (!playerId) {
    return { Code: 505, Message: 'Required field cannot be empty or null.' };
  }

  // Onboarding probe — answer 504 (unknown player) to prove the handler is reachable
  // and signatures verified without touching our DB.
  if (playerId === PROBE_PLAYER_ID) {
    return { Code: 504, Message: 'Player does not exist.' };
  }

  const admin = requireAdminClient();
  if (!admin) {
    // Supabase not configured on this instance — fail loudly rather than lie.
    return { Code: 563, Message: 'Unable to retrieve balance.' };
  }

  const { data, error } = await admin
    .from('wallets')
    .select('balance, currency')
    .eq('user_id', playerId)
    .single();

  if (error || !data) {
    return { Code: 504, Message: 'Player does not exist.' };
  }

  const rupees = Number(data.balance) || 0;
  const balanceFields = balanceFieldsFromRupees(rupees);

  return {
    Code: 0,
    Message: 'Successful.',
    PlayerID: playerId,
    Currency: data.currency || GX_CURRENCY,
    ...balanceFields,
  };
});
