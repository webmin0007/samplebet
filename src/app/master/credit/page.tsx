'use client';

import { useCallback, useEffect, useState } from 'react';
import { ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface Transfer {
  id: string;
  from_user_id: string | null;
  to_user_id: string;
  from_username: string | null;
  to_username: string | null;
  from_role: string | null;
  to_role: string | null;
  amount: number;
  direction: 'distribute' | 'reclaim';
  note: string | null;
  created_at: string;
  is_outgoing: boolean;
}

function formatInr(n: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);
}

export default function MasterCreditLogPage() {
  const { accessToken } = useAuth();
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    const res = await fetch('/api/panel/credit/transfers', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const data = await res.json();
    if (data.success) setTransfers(data.transfers || []);
    setLoading(false);
  }, [accessToken]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-black text-slate-900">Credit Log</h1>
        <p className="text-xs text-slate-500">Credit transfers in & out of your account</p>
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-xs">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-3 py-2 text-left font-semibold">Date</th>
              <th className="px-3 py-2 text-left font-semibold">Type</th>
              <th className="px-3 py-2 text-left font-semibold">Counterparty</th>
              <th className="px-3 py-2 text-right font-semibold">Amount</th>
              <th className="px-3 py-2 text-left font-semibold">Note</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center text-slate-400">
                  Loading...
                </td>
              </tr>
            ) : transfers.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center text-slate-400">
                  No credit transfers yet.
                </td>
              </tr>
            ) : (
              transfers.map((t) => {
                const counterpartyName = t.is_outgoing ? t.to_username : t.from_username;
                const counterpartyRole = t.is_outgoing ? t.to_role : t.from_role;
                return (
                  <tr key={t.id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="whitespace-nowrap px-3 py-2 text-slate-500">
                      {new Date(t.created_at).toLocaleString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={
                          t.is_outgoing
                            ? 'inline-flex items-center gap-1 rounded bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700'
                            : 'inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700'
                        }
                      >
                        {t.is_outgoing ? (
                          <>
                            <ArrowUpRight className="h-3 w-3" /> OUT
                          </>
                        ) : (
                          <>
                            <ArrowDownLeft className="h-3 w-3" /> IN
                          </>
                        )}
                      </span>
                    </td>
                    <td className="px-3 py-2 font-semibold text-slate-800">
                      {counterpartyName || '—'}
                      {counterpartyRole && (
                        <span className="ml-1 text-[10px] uppercase text-slate-400">
                          ({counterpartyRole})
                        </span>
                      )}
                    </td>
                    <td
                      className={`px-3 py-2 text-right font-bold ${
                        t.is_outgoing ? 'text-rose-700' : 'text-emerald-700'
                      }`}
                    >
                      {t.is_outgoing ? '-' : '+'}
                      {formatInr(t.amount)}
                    </td>
                    <td className="px-3 py-2 text-slate-600">{t.note || '—'}</td>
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
