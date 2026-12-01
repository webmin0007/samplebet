import { NextResponse } from 'next/server';
import { parseSignedWebhook, requireAdminClient } from '@/lib/apiHelpers';

interface RollbackPayload {
  userId: string;
  originalReferenceId: string;
  rollbackReferenceId: string;
}

/**
 * Seamless Wallet Endpoint: POST /api/wallet/rollback
 * Reverses a previous debit if a game round fails or is voided.
 */
export async function POST(req: Request) {
  const parsed = await parseSignedWebhook<RollbackPayload>(req);
  if (!parsed.ok || !parsed.payload) {
    return parsed.errorResponse!;
  }

  const { userId, originalReferenceId, rollbackReferenceId } = parsed.payload;
  if (!userId || !originalReferenceId || !rollbackReferenceId) {
    return NextResponse.json(
      {
        success: false,
        code: 'INVALID_PARAMS',
        message: 'userId, originalReferenceId, and rollbackReferenceId are required',
      },
      { status: 400 }
    );
  }

  const admin = requireAdminClient();
  if (!admin) {
    return NextResponse.json({
      success: true,
      mode: 'demo',
      userId,
      rollbackReferenceId,
      balance: 50000,
    });
  }

  const { data, error } = await admin.rpc('process_wallet_rollback', {
    p_user_id: userId,
    p_original_reference_id: originalReferenceId,
    p_rollback_reference_id: rollbackReferenceId,
  });

  if (error) {
    return NextResponse.json(
      { success: false, code: 'RPC_ERROR', message: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json(data, { status: data?.success ? 200 : 400 });
}
