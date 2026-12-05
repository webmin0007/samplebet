import { requireAdminClient } from '@/lib/apiHelpers';
import { createSignedCallback } from '@/lib/providers/casino/gx/handler';
import { balanceFieldsFromRupees, minorToDecimal, readAmountMinor } from '@/lib/providers/casino/gx/money';

// GX spec 6.2 — PlaceBet (debit). All-or-nothing batch. Never retried by GX.
// A firm refusal (any non-zero Code except 520/998/999/600) means we applied nothing.
// Transient codes (520/998/999/600) trigger a compensating CancelWager Refund.
// Idempotency on each transaction's TransactionId (spec 6.8) — we lean on the
// existing process_wallet_debit RPC which already treats p_reference_id as the key.

interface PlaceBetTxn {
  PlayerId: string;
  TransactionId: string;
  AmountMinor?: number;
  Amount?: number | string;
  GameId?: string;
  GameName?: string;
  Currency?: string;
}

export const POST = createSignedCallback(async ({ body }) => {
  const transactions = Array.isArray(body.Transactions) ? (body.Transactions as PlaceBetTxn[]) : [];
  if (transactions.length === 0) {
    return { Code: 505, Message: 'Required field cannot be empty or null.' };
  }

  const admin = requireAdminClient();
  if (!admin) {
    // Transient — GX will send a compensating Refund within ~30s.
    return { Code: 998, Message: 'System currently unable to process, please resend.' };
  }

  const results: Array<Record<string, unknown>> = [];

  // Per spec: batch is all-or-nothing. Easiest guarantee is to attempt each debit
  // and, on any firm refusal, fail the whole batch by returning a flat refusal
  // body. Single-transaction PlaceBet is the only shape GX sends today (6.2),
  // so this remains simple.
  for (const txn of transactions) {
    const playerId = txn.PlayerId;
    const txId = txn.TransactionId;
    const amountMinor = readAmountMinor(txn as unknown as Record<string, unknown>);

    if (!playerId || !txId || amountMinor === null || amountMinor <= 0) {
      return { Code: 505, Message: 'Required field cannot be empty or null.' };
    }

    const rupees = minorToDecimal(amountMinor);

    const { data, error } = await admin.rpc('process_wallet_debit', {
      p_user_id: playerId,
      p_amount: rupees,
      p_reference_id: txId,
      p_description: `GX ${txn.GameName || txn.GameId || 'casino'} bet`,
      p_add_exposure: false,
      p_sport: null,
    });

    if (error) {
      // Transient DB error — trigger compensating refund.
      return { Code: 998, Message: 'System currently unable to process, please resend.' };
    }

    const rpcResult = data as { success?: boolean; code?: string; balance?: number } | null;

    if (!rpcResult?.success) {
      const rpcCode = rpcResult?.code || '';
      if (rpcCode === 'INSUFFICIENT_FUNDS') {
        return { Code: 510, Message: 'Insufficient amount.' };
      }
      if (rpcCode === 'USER_NOT_FOUND' || rpcCode === 'WALLET_NOT_FOUND') {
        return { Code: 504, Message: 'Player does not exist.' };
      }
      if (rpcCode === 'USER_INACTIVE' || rpcCode === 'USER_BLOCKED') {
        return { Code: 542, Message: 'Player is inactive.' };
      }
      // Unknown RPC failure — treat as transient so GX sends a compensating refund.
      return { Code: 998, Message: 'System currently unable to process, please resend.' };
    }

    results.push({
      Code: 0,
      Message: 'Successful.',
      TransactionId: txId,
      OperatorTransactionId: txId,
      ...balanceFieldsFromRupees(Number(rpcResult.balance) || 0),
    });
  }

  return { Code: 0, Message: 'Successful.', Results: results };
});
