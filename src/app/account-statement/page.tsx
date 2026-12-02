'use client';

import { useMemo, useState } from 'react';
import { useWallet } from '@/context/WalletContext';
import { useToast } from '@/context/ToastContext';

const STATEMENT_TYPES = [
  'All',
  'Deposit',
  'Withdraw',
  'Settlement Deposit',
  'Settlement Withdraw',
  'Bet Settlement',
  'Rollback',
  'Voided',
  'Bonus Redeemed',
  'Bonus Rollback',
  'Refund',
] as const;

export default function AccountStatementPage() {
  const { transactions } = useWallet();
  const { showToast } = useToast();

  const [fromDate, setFromDate] = useState('2026-11-01');
  const [toDate, setToDate] = useState('2026-12-31');
  const [txType, setTxType] = useState<(typeof STATEMENT_TYPES)[number]>('All');
  const [pageSize, setPageSize] = useState(10);
  const [appliedFilter, setAppliedFilter] = useState({
    fromDate: '2026-11-01',
    toDate: '2026-12-31',
    txType: 'All' as (typeof STATEMENT_TYPES)[number],
  });

  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      if (appliedFilter.txType === 'Deposit' && tx.type !== 'deposit') return false;
      if (appliedFilter.txType === 'Withdraw' && tx.type !== 'withdrawal') return false;
      if (appliedFilter.txType === 'Bet Settlement' && tx.type !== 'bet' && tx.type !== 'win') {
        return false;
      }
      if (
        appliedFilter.txType !== 'All' &&
        appliedFilter.txType !== 'Deposit' &&
        appliedFilter.txType !== 'Withdraw' &&
        appliedFilter.txType !== 'Bet Settlement'
      ) {
        return tx.description.toLowerCase().includes(appliedFilter.txType.toLowerCase());
      }
      const parsed = new Date(tx.date);
      if (!Number.isNaN(parsed.getTime())) {
        const ymd = parsed.toISOString().slice(0, 10);
        if (appliedFilter.fromDate && ymd < appliedFilter.fromDate) return false;
        if (appliedFilter.toDate && ymd > appliedFilter.toDate) return false;
      }
      return true;
    });
  }, [transactions, appliedFilter]);

  const visibleRows = filtered.slice(0, pageSize);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedFilter({ fromDate, toDate, txType });
    showToast(`Statement filtered (${txType})`, 'success');
  };

  return (
    <div className="p-2.5 lg:p-4 space-y-3 bg-white min-h-[calc(100vh-140px)]">
      {/* Header Bar */}
      <div className="bg-[#0f2462] text-white px-4 py-2.5 rounded-t-[4px] flex items-center justify-between">
        <h1 className="text-sm font-bold uppercase tracking-wide">Account Statement</h1>
        <span className="text-[11px] font-semibold text-white/80">
          Total Records: {filtered.length}
        </span>
      </div>

      {/* Filter Bar */}
      <form
        onSubmit={handleSubmit}
        className="border border-gray-300 rounded-b-[4px] bg-white p-3 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 items-end"
      >
        <div>
          <label className="block text-[11px] font-bold text-[#4b5563] uppercase mb-1">
            From Date
          </label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="h-9 w-full rounded-[4px] border border-gray-300 bg-white px-3 text-xs text-gray-800 focus:border-[#0f2462] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-[#4b5563] uppercase mb-1">
            To Date
          </label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="h-9 w-full rounded-[4px] border border-gray-300 bg-white px-3 text-xs text-gray-800 focus:border-[#0f2462] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-[#4b5563] uppercase mb-1">
            Type
          </label>
          <select
            value={txType}
            onChange={(e) => setTxType(e.target.value as (typeof STATEMENT_TYPES)[number])}
            className="h-9 w-full rounded-[4px] border border-gray-300 bg-white px-3 text-xs font-medium text-gray-800 focus:border-[#0f2462] focus:outline-none"
          >
            {STATEMENT_TYPES.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-bold text-[#4b5563] uppercase mb-1">
            Show Entries
          </label>
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="h-9 w-full rounded-[4px] border border-gray-300 bg-white px-3 text-xs font-medium text-gray-800 focus:border-[#0f2462] focus:outline-none"
          >
            {[10, 25, 50, 100].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <div>
          <button
            type="submit"
            className="h-9 w-full rounded-[4px] bg-[#1a3da6] hover:bg-[#0f2462] text-xs font-bold uppercase tracking-wide text-white transition cursor-pointer"
          >
            Submit
          </button>
        </div>
      </form>

      {/* Statement Table */}
      <div className="overflow-x-auto border border-gray-300 rounded-[4px] bg-white">
        <table className="w-full min-w-[760px] text-xs border-collapse">
          <thead>
            <tr className="bg-[#0f2462] text-white divide-x divide-white/20">
              <th className="px-3 py-2 text-center font-bold uppercase">DATE</th>
              <th className="px-3 py-2 text-center font-bold uppercase">Credit</th>
              <th className="px-3 py-2 text-center font-bold uppercase">Debit</th>
              <th className="px-3 py-2 text-center font-bold uppercase">Balance</th>
              <th className="px-3 py-2 text-center font-bold uppercase">Transaction ID</th>
              <th className="px-3 py-2 text-center font-bold uppercase">Sports</th>
              <th className="px-3 py-2 text-center font-bold uppercase">Remark</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {visibleRows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-500 font-medium">
                  No data available in table
                </td>
              </tr>
            ) : (
              visibleRows.map((tx) => {
                const isCredit = tx.type === 'deposit' || tx.type === 'win';
                const sportLabel =
                  tx.type === 'deposit' || tx.type === 'withdrawal' ? 'Wallet' : 'Exchange';
                return (
                  <tr key={tx.id} className="hover:bg-[#f1f5ff] divide-x divide-gray-200 text-gray-800">
                    <td className="px-3 py-2 text-center whitespace-nowrap">{tx.date}</td>
                    <td className="px-3 py-2 text-right font-bold text-[#008000] tabular-nums">
                      {isCredit ? tx.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '-'}
                    </td>
                    <td className="px-3 py-2 text-right font-bold text-[#dc2626] tabular-nums">
                      {!isCredit ? tx.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '-'}
                    </td>
                    <td className="px-3 py-2 text-right font-bold text-[#0f2462] tabular-nums">
                      {tx.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-3 py-2 text-center font-mono text-[11px]">{tx.id}</td>
                    <td className="px-3 py-2 text-center font-semibold">{sportLabel}</td>
                    <td className="px-3 py-2 text-left">{tx.description}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
