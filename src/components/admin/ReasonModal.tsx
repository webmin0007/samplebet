'use client';

import { useState } from 'react';

interface ReasonModalProps {
  title: string;
  open: boolean;
  onConfirm: (reason: string) => void;
  onClose: () => void;
  confirmLabel?: string;
  placeholder?: string;
  requireReason?: boolean;
}

export function ReasonModal({
  title,
  open,
  onConfirm,
  onClose,
  confirmLabel = 'Confirm',
  placeholder = 'Reason (optional)',
  requireReason = false,
}: ReasonModalProps) {
  const [reason, setReason] = useState('');

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-5 shadow-2xl">
        <h3 className="mb-3 text-base font-bold text-slate-900">{title}</h3>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder={placeholder}
          rows={4}
          className="w-full rounded border border-slate-300 p-2 text-xs text-slate-800 focus:border-slate-500 focus:outline-none"
        />
        <div className="mt-4 flex justify-end gap-2">
          <button
            onClick={() => {
              setReason('');
              onClose();
            }}
            className="rounded border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            disabled={requireReason && !reason.trim()}
            onClick={() => {
              onConfirm(reason);
              setReason('');
            }}
            className="rounded bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-700 disabled:opacity-50"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
