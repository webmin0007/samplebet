import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';

export const GET = withAuth(
  async ({ req, ctx }) => {
    const { searchParams } = new URL(req.url);
    const days = Math.min(90, Math.max(1, parseInt(searchParams.get('days') || '7', 10)));
    const since = new Date(Date.now() - days * 86400000).toISOString();

    const { data, error } = await ctx.supabase
      .from('wallet_transactions')
      .select('created_at, amount, type')
      .gte('created_at', since)
      .in('type', ['bet_debit', 'bet_credit', 'deposit', 'withdrawal', 'rollback']);

    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }

    const buckets = new Map<
      string,
      { date: string; betDebit: number; betCredit: number; deposit: number; withdrawal: number; rollback: number }
    >();

    for (const row of data || []) {
      const date = (row.created_at as string).slice(0, 10);
      if (!buckets.has(date)) {
        buckets.set(date, {
          date,
          betDebit: 0,
          betCredit: 0,
          deposit: 0,
          withdrawal: 0,
          rollback: 0,
        });
      }
      const b = buckets.get(date)!;
      const amt = Number(row.amount || 0);
      const t = row.type as string;
      if (t === 'bet_debit') b.betDebit += Math.abs(amt);
      else if (t === 'bet_credit') b.betCredit += amt;
      else if (t === 'deposit') b.deposit += amt;
      else if (t === 'withdrawal') b.withdrawal += Math.abs(amt);
      else if (t === 'rollback') b.rollback += amt;
    }

    const rows = Array.from(buckets.values())
      .map((b) => ({
        ...b,
        ggr: Number((b.betDebit - b.betCredit - b.rollback).toFixed(2)),
      }))
      .sort((a, b) => (a.date > b.date ? 1 : -1));

    const totals = rows.reduce(
      (acc, r) => {
        acc.betDebit += r.betDebit;
        acc.betCredit += r.betCredit;
        acc.deposit += r.deposit;
        acc.withdrawal += r.withdrawal;
        acc.rollback += r.rollback;
        acc.ggr += r.ggr;
        return acc;
      },
      { betDebit: 0, betCredit: 0, deposit: 0, withdrawal: 0, rollback: 0, ggr: 0 }
    );

    return NextResponse.json({ success: true, days, rows, totals });
  },
  { role: 'admin' }
);
