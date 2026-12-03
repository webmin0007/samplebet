import { getServerEnv } from '@/lib/env';
import { getSupabaseAdminClient } from '@/lib/supabase/server';
import type { ExchangeMarketFormat } from '@/types';
import { fetchJsonIPv4 } from './fancyodds-http';
import { getFancyOddsManager, type FancyResultEntry } from './fancyodds-provider';
import { evaluateMarketOutcome, type ResultOutcomeInput } from './odds-math';

interface OpenBetRow {
  id: string;
  user_id: string;
  match_id: string;
  match_title: string;
  market_id: string;
  market_label: string;
  selection_name: string;
  bet_type: 'back' | 'lay';
  odds: number;
  stake: number;
  potential_profit: number;
  liability: number;
  status: string;
}

interface MarketResultApi {
  market: { id: string; name: string; type: string };
  event: { id: string; name: string };
  status: 'SETTLED' | 'VOIDED' | 'PENDING';
  winner?: { id: string; name: string };
  result?: number;
  corrected?: boolean;
}

export interface AutoSettleSummary {
  checked: number;
  settled: number;
  skipped: number;
  errors: string[];
  details: Array<{
    betId: string;
    marketId: string;
    outcome: string;
    reason: string;
  }>;
}

function inferFormatAndLine(bet: OpenBetRow, outcome: ResultOutcomeInput): {
  format: ExchangeMarketFormat;
  line?: number;
  rangeWidth?: number;
} {
  const rangeMatch = bet.market_label.match(/\[range:(\d+)\]/i);
  if (rangeMatch) {
    return {
      format: 'range',
      line: Number(bet.odds),
      rangeWidth: Number(rangeMatch[1]),
    };
  }
  if (typeof outcome.result === 'number' || /\[line\]/i.test(bet.market_label)) {
    return {
      format: 'line',
      line: Number(bet.odds),
    };
  }
  return {
    format: /bookmaker/i.test(bet.market_label) ? 'rate' : 'decimal',
  };
}

async function applySettlementToBet(
  bet: OpenBetRow,
  outcome: ResultOutcomeInput,
  runnerId?: string
): Promise<{ settled: boolean; outcome: string; reason: string; error?: string }> {
  const admin = getSupabaseAdminClient();
  if (!admin) {
    return { settled: false, outcome: 'skipped', reason: 'Supabase admin client unavailable' };
  }

  const { format, line, rangeWidth } = inferFormatAndLine(bet, outcome);
  const evalResult = evaluateMarketOutcome(
    {
      betType: bet.bet_type,
      format,
      runnerId,
      selectionName: bet.selection_name,
      line,
      rangeWidth,
      liability: Number(bet.liability),
      potentialProfit: Number(bet.potential_profit),
    },
    outcome
  );

  if (evalResult.decision === 'pending' || evalResult.decision === 'reopen') {
    return { settled: false, outcome: evalResult.decision, reason: evalResult.reason };
  }

  // Optimistic claim so concurrent SSE/manual/cron triggers never double-settle
  const { data: claimed, error: claimErr } = await admin
    .from('bets')
    .update({
      status: evalResult.decision,
      settled_at: new Date().toISOString(),
    })
    .eq('id', bet.id)
    .eq('status', 'open')
    .select('id')
    .maybeSingle();

  if (claimErr || !claimed) {
    return {
      settled: false,
      outcome: 'skipped',
      reason: claimErr ? claimErr.message : 'Already claimed/settled',
    };
  }

  const creditAmount =
    evalResult.decision === 'won'
      ? Number(bet.potential_profit) + Number(bet.liability)
      : evalResult.decision === 'void'
        ? Number(bet.liability)
        : 0;

  const { data: rpcRes, error: rpcErr } = await admin.rpc('process_wallet_credit', {
    p_user_id: bet.user_id,
    p_amount: creditAmount,
    p_reference_id: `autosettle_${bet.id}`,
    p_type: evalResult.decision === 'void' ? 'rollback' : 'bet_credit',
    p_description: `Auto-settle (${evalResult.decision.toUpperCase()}): ${bet.match_title} / ${bet.market_label}`,
    p_release_exposure: Number(bet.liability),
    p_sport: 'exchange',
  });

  if (rpcErr || (rpcRes && typeof rpcRes === 'object' && 'success' in rpcRes && !rpcRes.success)) {
    await admin
      .from('bets')
      .update({ status: 'open', settled_at: null })
      .eq('id', bet.id);

    const errMsg = rpcErr?.message || (rpcRes as { message?: string })?.message || 'Wallet credit failed';
    return {
      settled: false,
      outcome: 'error',
      reason: errMsg,
      error: errMsg,
    };
  }

  return {
    settled: true,
    outcome: evalResult.decision,
    reason: evalResult.reason,
  };
}

/**
 * Settle open Fancy Odds bets for a single live `result` SSE entry.
 */
export async function handleLiveResultSettlement(entry: FancyResultEntry): Promise<void> {
  const admin = getSupabaseAdminClient();
  if (!admin) return;

  if (entry.action === 'UNSETTLED') {
    console.warn(`[AutoSettle] UNSETTLED event received for market ${entry.market.id} (${entry.event.name})`);
    return;
  }

  const { data: openBets } = await admin
    .from('bets')
    .select('*')
    .eq('status', 'open')
    .eq('market_id', entry.market.id);

  if (!openBets || openBets.length === 0) return;

  const outcome: ResultOutcomeInput = {
    action: entry.action,
    winner: entry.winner,
    result: entry.result,
  };

  for (const bet of openBets as OpenBetRow[]) {
    await applySettlementToBet(bet, outcome);
  }
}

/**
 * Reconcile open bets (`market_id` starting with `mk_`) against Fancy Odds
 * `/v1/results` and `/v1/markets/{id}/result` endpoints.
 */
export async function settleOpenBetsFromFeed(): Promise<AutoSettleSummary> {
  const admin = getSupabaseAdminClient();
  const summary: AutoSettleSummary = {
    checked: 0,
    settled: 0,
    skipped: 0,
    errors: [],
    details: [],
  };

  if (!admin) {
    summary.errors.push('Supabase admin client is not configured');
    return summary;
  }

  const { data: openBets, error } = await admin
    .from('bets')
    .select('*')
    .eq('status', 'open')
    .like('market_id', 'mk_%')
    .limit(200);

  if (error) {
    summary.errors.push(error.message);
    return summary;
  }

  const bets = (openBets || []) as OpenBetRow[];
  if (bets.length === 0) return summary;

  summary.checked = bets.length;
  const manager = getFancyOddsManager();
  const recent = await manager.fetchRecentResults(0, 500);

  // Keep highest seq per market id
  const byMarket = new Map<string, FancyResultEntry>();
  for (const r of recent) {
    const prev = byMarket.get(r.market.id);
    if (!prev || r.seq > prev.seq) {
      byMarket.set(r.market.id, r);
    }
  }

  const { sportsFeedWsUrl, sportsFeedApiKey } = getServerEnv();
  const baseUrl = sportsFeedWsUrl || 'https://api-sandbox.fancyodds.live';

  // Fetch per-market result for any open market IDs missing from recent 48h window (up to 10 markets)
  const missingMarketIds = Array.from(new Set(bets.map((b) => b.market_id)))
    .filter((id) => !byMarket.has(id))
    .slice(0, 10);

  for (const mkId of missingMarketIds) {
    if (!sportsFeedApiKey) break;
    try {
      const res = await fetchJsonIPv4<MarketResultApi>(
        baseUrl,
        `/v1/markets/${encodeURIComponent(mkId)}/result`,
        sportsFeedApiKey
      );
      if (res.status === 200 && res.data && res.data.status !== 'PENDING') {
        byMarket.set(mkId, {
          seq: 0,
          action: res.data.status === 'VOIDED' ? 'VOIDED' : res.data.corrected ? 'CORRECTED' : 'SETTLED',
          sport: '',
          event: res.data.event,
          market: res.data.market,
          winner: res.data.winner,
          result: res.data.result,
          at: new Date().toISOString(),
        });
      }
    } catch {
      // Ignore single market lookup failure
    }
    await new Promise((r) => setTimeout(r, 550));
  }

  for (const bet of bets) {
    const entry = byMarket.get(bet.market_id);
    if (!entry) {
      summary.skipped++;
      continue;
    }
    const res = await applySettlementToBet(bet, {
      action: entry.action,
      winner: entry.winner,
      result: entry.result,
    });
    summary.details.push({
      betId: bet.id,
      marketId: bet.market_id,
      outcome: res.outcome,
      reason: res.reason,
    });
    if (res.settled) summary.settled++;
    else if (res.error) summary.errors.push(res.error);
    else summary.skipped++;
  }

  return summary;
}

const globalSettler = globalThis as unknown as { __fancyAutoSettlerBound?: boolean };

export function ensureAutoSettlerSubscribed() {
  if (globalSettler.__fancyAutoSettlerBound) return;
  globalSettler.__fancyAutoSettlerBound = true;
  getFancyOddsManager().registerResultListener((entry) => {
    void handleLiveResultSettlement(entry);
  });
}
