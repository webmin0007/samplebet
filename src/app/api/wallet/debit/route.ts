import { NextResponse } from 'next/server';
import { parseSignedWebhook, requireAdminClient } from '@/lib/apiHelpers';

interface DebitPayload {
  userId: string;
  amount: number;
  referenceId: string;
  description?: string;
  addExposure?: boolean;
  sport?: string;
}

/**
 * Seamless Wallet Endpoint: POST /api/wallet/debit
 * Atomically deducts bet stake using Postgres row-locking & idempotency.
 */
export async function POST(req: Request) {
  const parsed = await parseSignedWebhook<DebitPayload>(req);
  if (!parsed.ok || !parsed.payload) {
    return parsed.errorResponse!;
  }

  const { userId, amount, referenceId, description, addExposure, sport } = parsed.payload;
  if (!userId || !referenceId || typeof amount !== 'number' || amount <= 0) {
    return NextResponse.json(
      { success: false, code: 'INVALID_PARAMS', message: 'userId, positive amount, and referenceId are required' },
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
      balance: 50000 - amount,
    });
  }

  const { data, error } = await admin.rpc('process_wallet_debit', {
    p_user_id: userId,
    p_amount: amount,
    p_reference_id: referenceId,
    p_description: description || 'Seamless Wallet Debit',
    p_add_exposure: Boolean(addExposure),
    p_sport: sport || null,
  });

  if (error) {
    return NextResponse.json(
      { success: false, code: 'RPC_ERROR', message: error.message },
      { status: 500 }
    );
  }

  const statusCode = data?.success ? 200 : data?.code === 'INSUFFICIENT_FUNDS' ? 402 : 400;
  return NextResponse.json(data, { status: statusCode });
}
