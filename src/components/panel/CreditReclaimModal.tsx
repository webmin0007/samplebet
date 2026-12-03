'use client';

import { useState } from 'react';
import { X, ArrowUpCircle } from 'lucide-react';

interface CreditReclaimModalProps {
  open: boolean;
  onClose: () => void;
  fromUsername: string;
  fromCreditBalance: number;
  onSubmit: (amount: number, note: string) => Promise<{ success: boolean; message?: string }>;
}

function formatInr(n: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);
}

export function CreditReclaimModal({
  open,
  onClose,
  fromUsername,
  fromCreditBalance,
  onSubmit,
}: CreditReclaimModalProps) {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const n = Number(amount);
    if (!n || n <= 0) {
      setError('Enter a positive amount');
      return;
    }
    if (n > fromCreditBalance) {
      setError(`Cannot reclaim more than ${fromUsername}'s credit balance`);
      return;
    }
    setLoading(true);
    const result = await onSubmit(n, note.trim());
    setLoading(false);
    if (result.success) {
      setAmount('');
      setNote('');
      onClose();
    } else {
      setError(result.message || 'Reclaim failed');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <div className="flex items-center gap-2">
            <ArrowUpCircle className="h-5 w-5 text-amber-600" />
            <h2 className="text-sm font-bold text-slate-900">Reclaim Credit</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded p-1 hover:bg-slate-100">
            <X className="h-4 w-4 text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div>
            <div className="text-[11px] font-semibold uppercase text-slate-500">From</div>
            <div className="mt-0.5 text-sm font-bold text-slate-900">{fromUsername}</div>
          </div>

          <div className="rounded-md bg-amber-50 p-3">
            <div className="text-[11px] font-bold uppercase text-amber-700">
              Their Available Credit
            </div>
            <div className="mt-0.5 text-lg font-black text-amber-900">
              {formatInr(fromCreditBalance)}
            </div>
            <div className="mt-1 text-[10px] text-amber-700">
              Pulled back into your credit balance. Does not affect wallet funds.
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold uppercase text-slate-600">
              Amount (INR)
            </label>
            <input
              type="number"
              step="1"
              min="1"
              max={fromCreditBalance}
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
              placeholder="e.g. 5000"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold uppercase text-slate-600">
              Reason (optional)
            </label>
            <input
              type="text"
              maxLength={120}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
              placeholder="e.g. Over-allocation correction"
            />
          </div>

          {error && (
            <div className="rounded-md bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || fromCreditBalance <= 0}
              className="rounded bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700 disabled:opacity-50"
            >
              {loading ? 'Reclaiming...' : 'Reclaim Credit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
