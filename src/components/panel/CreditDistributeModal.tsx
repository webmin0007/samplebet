'use client';

import { useState } from 'react';
import { X, ArrowDownCircle } from 'lucide-react';

interface CreditDistributeModalProps {
  open: boolean;
  onClose: () => void;
  recipientUsername: string;
  availableCredit: number | null;
  onSubmit: (amount: number, note: string) => Promise<{ success: boolean; message?: string }>;
}

function formatInr(n: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);
}

export function CreditDistributeModal({
  open,
  onClose,
  recipientUsername,
  availableCredit,
  onSubmit,
}: CreditDistributeModalProps) {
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
    if (availableCredit !== null && n > availableCredit) {
      setError('Amount exceeds your credit balance');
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
      setError(result.message || 'Transfer failed');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <div className="flex items-center gap-2">
            <ArrowDownCircle className="h-5 w-5 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900">Distribute Credit</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded p-1 hover:bg-slate-100">
            <X className="h-4 w-4 text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div>
            <div className="text-[11px] font-semibold uppercase text-slate-500">Recipient</div>
            <div className="mt-0.5 text-sm font-bold text-slate-900">{recipientUsername}</div>
          </div>

          {availableCredit !== null && (
            <div className="rounded-md bg-emerald-50 p-3">
              <div className="text-[11px] font-bold uppercase text-emerald-700">Your Credit Balance</div>
              <div className="mt-0.5 text-lg font-black text-emerald-900">{formatInr(availableCredit)}</div>
            </div>
          )}

          <div>
            <label className="text-[11px] font-semibold uppercase text-slate-600">
              Amount (INR)
            </label>
            <input
              type="number"
              step="1"
              min="1"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
              placeholder="e.g. 10000"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold uppercase text-slate-600">
              Note (optional)
            </label>
            <input
              type="text"
              maxLength={120}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
              placeholder="e.g. Week 42 recharge"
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
              disabled={loading}
              className="rounded bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {loading ? 'Transferring...' : 'Distribute Credit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
