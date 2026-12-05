import { requireAdminClient } from '@/lib/apiHelpers';
import { createSignedCallback } from '@/lib/providers/casino/gx/handler';
import { balanceFieldsFromRupees, minorToDecimal, readAmountMinor } from '@/lib/providers/casino/gx/money';

// GX spec 6.3 — SettleBet (credit). Per-transaction: each entry succeeds or fails
// on its own. Credit AmountMinor exactly — never derive from Result/Multiplier.
// A loss arrives as Amount 0 with Result LOSE — apply it (zero credit) to close
// the bet. Idempotency on each entry's TransactionId.
//
// Our process_wallet_credit RPC is idempotent on p_reference_id, and accepts zero.

interface SettleBetTxn {
  PlayerId: string;
  TransactionId: string;
  BetId?: string;
  AmountMinor?: number;
  Amount?: number | string;
  Result?: string;
}

export const POST = createSignedCallback(async ({ body }) => {
  const transactions = Array.isArray(body.Transactions) ? (body.Transactions as SettleBetTxn[]) : [];
  if (transactions.length === 0) {
    return { Code: 505, Message: 'Required field cannot be empty or null.' };
  }

  const admin = requireAdminClient();
  if (!admin) {
    // Transient at the batch level — GX retries the whole batch (spec 6.7).
    return { Code: 998, Message: 'System currently unable to process, please resend.' };
  }

  const results: Array<Record<string, unknown>> = [];

  for (const txn of transactions) {
    const playerId = txn.PlayerId;
    const txId = txn.TransactionId;
    const amountMinor = readAmountMinor(txn as unknown as Record<string, unknown>);

    if (!playerId || !txId || amountMinor === null || amountMinor < 0) {
      results.push({
        Code: 505,
        Message: 'Required field cannot be empty or null.',
        TransactionId: txId || '',
      });
      continue;
    }

    const rupees = minorToDecimal(amountMinor);

    const { data, error } = await admin.rpc('process_wallet_credit', {
      p_user_id: playerId,
      p_amount: rupees,
      p_reference_id: txId,
      p_type: 'bet_credit',
      p_description: `GX settlement ${txn.Result || ''} ${txn.BetId || ''}`.trim(),
      p_release_exposure: 0,
      p_sport: null,
    });

    if (error) {
      // Transient per-entry — GX retries this entry.
      results.push({
        Code: 520,
        Message: 'Transaction is being processed.',
        TransactionId: txId,
      });
      continue;
    }

    const rpcResult = data as { success?: boolean; code?: string; balance?: number } | null;

    if (!rpcResult?.success) {
      const rpcCode = rpcResult?.code || '';
      if (rpcCode === 'USER_NOT_FOUND' || rpcCode === 'WALLET_NOT_FOUND') {
        // Final — stop retrying this entry.
        results.push({
          Code: 504,
          Message: 'Player does not exist.',
          TransactionId: txId,
          Retry: false,
        });
        continue;
      }
      // Unknown RPC failure — transient, retry.
      results.push({
        Code: 998,
        Message: 'System currently unable to process, please resend.',
        TransactionId: txId,
      });
      continue;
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
