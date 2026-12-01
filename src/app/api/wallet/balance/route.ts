import { NextResponse } from 'next/server';
import { parseSignedWebhook, requireAdminClient } from '@/lib/apiHelpers';

interface BalancePayload {
  userId: string;
}

/**
 * Seamless Wallet Endpoint: POST /api/wallet/balance
 * Called by game aggregators (Mac88, Spribe Aviator, JILI, Evolution) to query balance.
 */
export async function POST(req: Request) {
  const parsed = await parseSignedWebhook<BalancePayload>(req);
  if (!parsed.ok || !parsed.payload) {
    return parsed.errorResponse!;
  }

  const { userId } = parsed.payload;
  if (!userId) {
    return NextResponse.json(
      { success: false, code: 'MISSING_USER', message: 'userId is required' },
      { status: 400 }
    );
  }

  const admin = requireAdminClient();
  if (!admin) {
    return NextResponse.json({
      success: true,
      mode: 'demo',
      userId,
      balance: 50000,
      currency: 'INR',
    });
  }

  const { data, error } = await admin
    .from('wallets')
    .select('balance, exposure, bonus_balance, currency')
    .eq('user_id', userId)
    .single();

  if (error || !data) {
    return NextResponse.json(
      { success: false, code: 'WALLET_NOT_FOUND', message: 'Player wallet not found' },
      { status: 404 }
    );
  }

  return NextResponse.json({
    success: true,
    userId,
    balance: Number(data.balance),
    exposure: Number(data.exposure),
    bonusBalance: Number(data.bonus_balance),
    currency: data.currency,
  });
}
