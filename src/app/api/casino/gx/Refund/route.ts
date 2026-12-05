import { requireAdminClient } from '@/lib/apiHelpers';
import { createSignedCallback } from '@/lib/providers/casino/gx/handler';
import { balanceFieldsFromRupees } from '@/lib/providers/casino/gx/money';

// GX spec 6.4 — Refund (reversal). Today GX sends only CancelWager, carrying the
// original PlaceBet TransactionId in RefTransactionId[0]. Per-transaction, same
// batching semantics as SettleBet.
//
// Rules:
//   - No amount in the request — look up what was debited and reverse it.
//   - 545 when we never applied the referenced transaction (success for GX).
//   - Reverse a given PlaceBet at most once (6.4 one-follow-up rule).
//   - CancelSettlement / CancelCommission / Cancel aren't sent today — return 612.
//
// Our process_wallet_rollback RPC is idempotent on p_rollback_reference_id
// AND looks up p_original_reference_id (which is the PlaceBet TransactionId).

interface RefundTxn {
  PlayerId: string;
  TransactionId: string;
  RefTransactionId?: string[];
  TransactionType?: string;
}

export const POST = createSignedCallback(async ({ body }) => {
  const transactions = Array.isArray(body.Transactions) ? (body.Transactions as RefundTxn[]) : [];
  if (transactions.length === 0) {
    return { Code: 505, Message: 'Required field cannot be empty or null.' };
  }

  const admin = requireAdminClient();
  if (!admin) {
    return { Code: 998, Message: 'System currently unable to process, please resend.' };
  }

  const results: Array<Record<string, unknown>> = [];

  for (const txn of transactions) {
    const playerId = txn.PlayerId;
    const txId = txn.TransactionId;
    const txType = txn.TransactionType || 'CancelWager';
    const refId = Array.isArray(txn.RefTransactionId) ? txn.RefTransactionId[0] : '';

    if (!playerId || !txId || !refId) {
      results.push({
        Code: 505,
        Message: 'Required field cannot be empty or null.',
        TransactionId: txId || '',
      });
      continue;
    }

    if (txType !== 'CancelWager') {
      // Not sent today per spec 6.4. If/when GX adds Cancel/CancelSettlement/
      // CancelCommission, wire them here.
      results.push({
        Code: 612,
        Message: `Transaction type ${txType} not supported.`,
        TransactionId: txId,
        Retry: false,
      });
      continue;
    }

    const { data, error } = await admin.rpc('process_wallet_rollback', {
      p_user_id: playerId,
      p_original_reference_id: refId,
      p_rollback_reference_id: txId,
    });

    if (error) {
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
      // Our RPC returns something like 'ORIGINAL_NOT_FOUND' when the debit was
      // never recorded. For GX a compensating refund this is SUCCESS: answer 545.
      if (
        rpcCode === 'ORIGINAL_NOT_FOUND' ||
        rpcCode === 'REFERENCE_NOT_FOUND' ||
        rpcCode === 'NOT_FOUND'
      ) {
        results.push({
          Code: 545,
          Message: 'Reference transaction not found.',
          TransactionId: txId,
        });
        continue;
      }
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
