import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';
import { getServerEnv } from '@/lib/env';
import { getSportsProvider } from '@/lib/providers/sports';
import {
  computeBetRiskAndProfit,
  isMarketTradeable,
} from '@/lib/providers/sports/odds-math';
import type { BetSelection, PlacedBet } from '@/types';

interface PlaceBetRequest {
  selections: BetSelection[];
}

export const GET = withAuth(async ({ ctx }) => {
  const { data, error } = await ctx.supabase
    .from('bets')
    .select('*')
    .eq('user_id', ctx.user.id)
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }

  const bets: PlacedBet[] = (data || []).map((row) => ({
    id: row.id,
    matchTitle: row.match_title,
    marketLabel: row.market_label,
    type: row.bet_type,
    odds: Number(row.odds),
    stake: Number(row.stake),
    potentialProfit: Number(row.potential_profit),
    status: row.status,
    placedAt: row.created_at,
  }));

  return NextResponse.json({ success: true, mode: 'supabase', bets });
});

export const POST = withAuth(async ({ req, ctx }) => {
  let body: PlaceBetRequest;
  try {
    body = (await req.json()) as PlaceBetRequest;
  } catch {
    return NextResponse.json({ success: false, message: 'Invalid JSON' }, { status: 400 });
  }

  const selections = body.selections || [];
  if (selections.length === 0) {
    return NextResponse.json({ success: false, message: 'Choose an event first' }, { status: 400 });
  }

  const invalidStake = selections.some((s) => !s.stake || s.stake <= 0);
  if (invalidStake) {
    return NextResponse.json(
      { success: false, message: 'Add a valid stake to each pick' },
      { status: 400 }
    );
  }

  const placedBets: PlacedBet[] = [];
  let latestBalance: number | undefined;
  const { sportsFeedProvider } = getServerEnv();
  const sportsProvider = sportsFeedProvider === 'api' ? getSportsProvider() : null;

  for (let i = 0; i < selections.length; i++) {
    const sel = selections[i];
    let effectiveFormat = sel.format || 'decimal';
    let effectiveRate = sel.rate;
    let effectiveLine = sel.line;
    let effectiveRangeWidth = sel.rangeWidth;
    let selectionName = sel.selectionName || sel.marketLabel;
    let storedMarketLabel = sel.marketLabel;

    // Validate live tradeability against Fancy Odds feed when a live marketId is supplied
    if (sportsProvider && sel.marketId && sel.marketId.startsWith('mk_')) {
      const liveMatch = await sportsProvider.getMatch(sel.matchId);
      const liveMarket = liveMatch?.exchangeMarkets?.find((m) => m.id === sel.marketId);
      if (!liveMarket) {
        return NextResponse.json(
          { success: false, message: `Market unavailable for ${sel.marketLabel}` },
          { status: 409 }
        );
      }

      const runner =
        (sel.runnerId && liveMarket.runners.find((r) => r.id === sel.runnerId)) ||
        liveMarket.runners.find(
          (r) => r.name.trim().toLowerCase() === selectionName.trim().toLowerCase()
        );

      if (!isMarketTradeable(liveMarket, runner)) {
        const statusReason = liveMarket.stale ? 'SUSPENDED (STALE)' : liveMarket.status;
        return NextResponse.json(
          { success: false, message: `${liveMarket.name} is ${statusReason}` },
          { status: 409 }
        );
      }

      effectiveFormat = liveMarket.format;
      if (runner) {
        selectionName = runner.name;
        const sideCells = sel.type === 'back' ? runner.back : runner.lay;
        const matchedCell =
          (effectiveFormat === 'line' || effectiveFormat === 'range') && effectiveLine !== undefined
            ? sideCells.find((c) => c.price === effectiveLine) || sideCells[0]
            : sideCells[0];

        if (!matchedCell) {
          return NextResponse.json(
            { success: false, message: `No ${sel.type} price available for ${runner.name}` },
            { status: 409 }
          );
        }

        if (effectiveFormat === 'line') {
          if (effectiveLine !== undefined && Math.abs(matchedCell.price - effectiveLine) > 0.01) {
            return NextResponse.json(
              {
                success: false,
                message: `Line moved for ${liveMarket.name} (now ${matchedCell.price})`,
              },
              { status: 409 }
            );
          }
          effectiveLine = matchedCell.price;
          effectiveRate = matchedCell.size > 0 ? matchedCell.size : effectiveRate ?? 100;
        } else if (effectiveFormat === 'range') {
          effectiveLine = matchedCell.price;
          effectiveRate = matchedCell.size > 0 ? matchedCell.size : effectiveRate ?? 100;
          effectiveRangeWidth = matchedCell.width ?? effectiveRangeWidth ?? 1;
        } else if (effectiveFormat === 'rate') {
          effectiveRate = matchedCell.price;
        }
      }
    }

    const risk = computeBetRiskAndProfit({
      format: effectiveFormat,
      type: sel.type,
      odds: sel.odds,
      stake: sel.stake,
      line: effectiveLine,
      rate: effectiveRate,
    });

    if (effectiveFormat === 'line' && !/\[line\]/i.test(storedMarketLabel)) {
      storedMarketLabel = `${storedMarketLabel} [line]`;
    } else if (
      effectiveFormat === 'range' &&
      effectiveRangeWidth &&
      !/\[range:/i.test(storedMarketLabel)
    ) {
      storedMarketLabel = `${storedMarketLabel} [range:${effectiveRangeWidth}]`;
    }

    const liability = risk.liability;
    const potentialProfit = risk.potentialProfit;
    const storedOdds =
      effectiveFormat === 'line' || effectiveFormat === 'range'
        ? effectiveLine ?? sel.odds
        : risk.displayOdds;

    const refId = `bet_${ctx.user.id}_${Date.now()}_${i}`;

    const { data: debitRes, error: rpcErr } = await ctx.supabase.rpc('process_wallet_debit', {
      p_user_id: ctx.user.id,
      p_amount: liability,
      p_reference_id: refId,
      p_description: `${sel.type.toUpperCase()} ${selectionName} @ ${storedOdds}`,
      p_add_exposure: true,
      p_sport: 'exchange',
    });

    if (rpcErr || !debitRes?.success) {
      return NextResponse.json(
        {
          success: false,
          message: debitRes?.message || rpcErr?.message || 'Unable to debit wallet',
        },
        { status: debitRes?.code === 'INSUFFICIENT_FUNDS' ? 402 : 400 }
      );
    }

    latestBalance = Number(debitRes.balance);

    const { data: insertedBet, error: betErr } = await ctx.supabase
      .from('bets')
      .insert({
        user_id: ctx.user.id,
        match_id: sel.matchId,
        match_title: sel.matchTitle,
        market_id: sel.marketId || 'match_odds',
        market_label: storedMarketLabel,
        selection_name: selectionName,
        bet_type: sel.type,
        odds: storedOdds,
        stake: sel.stake,
        potential_profit: potentialProfit,
        liability,
        status: 'open',
      })
      .select()
      .single();

    if (betErr || !insertedBet) {
      await ctx.supabase.rpc('process_wallet_rollback', {
        p_user_id: ctx.user.id,
        p_original_reference_id: refId,
        p_rollback_reference_id: `${refId}_rb`,
      });
      return NextResponse.json(
        { success: false, message: betErr?.message || 'Bet insert failed' },
        { status: 500 }
      );
    }

    placedBets.push({
      id: insertedBet.id,
      matchTitle: insertedBet.match_title,
      marketLabel: insertedBet.market_label,
      type: insertedBet.bet_type,
      odds: Number(insertedBet.odds),
      stake: Number(insertedBet.stake),
      potentialProfit: Number(insertedBet.potential_profit),
      status: insertedBet.status,
      placedAt: insertedBet.created_at,
    });
  }

  return NextResponse.json({
    success: true,
    mode: 'supabase',
    placedBets,
    balance: latestBalance,
  });
});
