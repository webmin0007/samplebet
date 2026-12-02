import { NextResponse } from 'next/server';
import { parseSignedWebhook, requireAdminClient } from '@/lib/apiHelpers';

interface CreditPayload {
  userId: string;
  amount: number;
  referenceId: string;
  type?: 'bet_credit' | 'deposit' | 'bonus';
  description?: string;
  releaseExposure?: number;
  sport?: string;
}

/**
 * Seamless Wallet Endpoint: POST /api/wallet/credit
 * Atomically credits winnings or payouts using Postgres row-locking & idempotency.
 */
export async function POST(req: Request) {
  const parsed = await parseSignedWebhook<CreditPayload>(req);
  if (!parsed.ok || !parsed.payload) {
    return parsed.errorResponse!;
  }

  const { userId, amount, referenceId, type, description, releaseExposure, sport } = parsed.payload;
  if (!userId || !referenceId || typeof amount !== 'number' || amount < 0) {
    return NextResponse.json(
      { success: false, code: 'INVALID_PARAMS', message: 'userId, non-negative amount, and referenceId are required' },
      { status: 400 }
    );
  }

  const admin = requireAdminClient();
  if (!admin) {
    return NextResponse.json({
      success: true,
      mode: 'demo',
      userId,
      referenceId,
      balance: 50000 + amount,
    });
  }

  const { data, error } = await admin.rpc('process_wallet_credit', {
    p_user_id: userId,
    p_amount: amount,
    p_reference_id: referenceId,
    p_type: type || 'bet_credit',
    p_description: description || 'Seamless Wallet Credit',
    p_release_exposure: releaseExposure || 0,
    p_sport: sport || null,
  });

  if (error) {
    return NextResponse.json(
      { success: false, code: 'RPC_ERROR', message: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json(data, { status: data?.success ? 200 : 400 });
}
