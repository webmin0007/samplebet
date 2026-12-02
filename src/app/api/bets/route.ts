import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';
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

  for (let i = 0; i < selections.length; i++) {
    const sel = selections[i];
    const liability =
      sel.type === 'back'
        ? sel.stake
        : Number((sel.stake * Math.max(0.01, sel.odds - 1)).toFixed(2));
    const potentialProfit =
      sel.type === 'back' ? Number((sel.stake * (sel.odds - 1)).toFixed(2)) : sel.stake;

    const refId = `bet_${ctx.user.id}_${Date.now()}_${i}`;

    const { data: debitRes, error: rpcErr } = await ctx.supabase.rpc('process_wallet_debit', {
      p_user_id: ctx.user.id,
      p_amount: liability,
      p_reference_id: refId,
      p_description: `${sel.type.toUpperCase()} ${sel.marketLabel} @ ${sel.odds}`,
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
        market_id: 'match_odds',
        market_label: sel.marketLabel,
        selection_name: sel.marketLabel,
        bet_type: sel.type,
        odds: sel.odds,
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
