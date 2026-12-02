'use client';

import { useToast } from '@/context/ToastContext';
import { X, CheckCircle, AlertCircle } from 'lucide-react';

export function Toast() {
  const { toast, dismissToast } = useToast();

  if (!toast) return null;

  const isSuccess = toast.type === 'success';

  return (
    <div
      role="status"
      className="fixed bottom-20 left-1/2 z-[100] -translate-x-1/2 animate-slide-up"
    >
      <div
        className={`flex items-center gap-3 rounded-lg border bg-white px-4 py-3 shadow-2xl ${
          isSuccess
            ? 'border-success/40 text-success'
            : 'border-danger/40 text-danger'
        }`}
      >
        {isSuccess ? (
          <CheckCircle className="h-5 w-5 shrink-0" />
        ) : (
          <AlertCircle className="h-5 w-5 shrink-0" />
        )}
        <span className="text-sm font-medium">{toast.message}</span>
        <button
          onClick={dismissToast}
          className="ml-2 shrink-0 rounded p-0.5 text-gray-500 hover:bg-gray-100 hover:text-gray-800"
          aria-label="Dismiss notification"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

