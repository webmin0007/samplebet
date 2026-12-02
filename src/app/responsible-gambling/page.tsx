'use client';

import { useCallback, useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { authedJson } from '@/lib/apiFetch';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

interface LimitsRow {
  deposit_limit_daily: number | string | null;
  deposit_limit_weekly: number | string | null;
  deposit_limit_monthly: number | string | null;
  stake_limit_per_bet: number | string | null;
  session_timeout_minutes: number | null;
  self_exclusion_until: string | null;
}

function num(v: number | string | null | undefined): string {
  if (v === null || v === undefined || v === '') return '';
  return String(v);
}

export default function ResponsibleGamblingPage() {
  const { isLoggedIn } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [depositDaily, setDepositDaily] = useState('');
  const [depositWeekly, setDepositWeekly] = useState('');
  const [depositMonthly, setDepositMonthly] = useState('');
  const [stakeLimit, setStakeLimit] = useState('');
  const [sessionTimeout, setSessionTimeout] = useState('');
  const [selfExclusionUntil, setSelfExclusionUntil] = useState('');

  const load = useCallback(async () => {
    if (!isLoggedIn) return;
    setLoading(true);
    try {
      const res = await authedJson<{ limits: LimitsRow | null }>('/api/user/limits');
      const l = res.limits;
      if (l) {
        setDepositDaily(num(l.deposit_limit_daily));
        setDepositWeekly(num(l.deposit_limit_weekly));
        setDepositMonthly(num(l.deposit_limit_monthly));
        setStakeLimit(num(l.stake_limit_per_bet));
        setSessionTimeout(l.session_timeout_minutes?.toString() || '');
        setSelfExclusionUntil(l.self_exclusion_until?.slice(0, 10) || '');
      }
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Failed', 'error');
    } finally {
      setLoading(false);
    }
  }, [isLoggedIn, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await authedJson('/api/user/limits', {
        method: 'POST',
        body: JSON.stringify({
          depositLimitDaily: depositDaily ? Number(depositDaily) : null,
          depositLimitWeekly: depositWeekly ? Number(depositWeekly) : null,
          depositLimitMonthly: depositMonthly ? Number(depositMonthly) : null,
          stakeLimitPerBet: stakeLimit ? Number(stakeLimit) : null,
          sessionTimeoutMinutes: sessionTimeout ? Number(sessionTimeout) : null,
          selfExclusionUntil: selfExclusionUntil ? `${selfExclusionUntil}T23:59:59Z` : null,
        }),
      });
      showToast('Limits saved', 'success');
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const selfExclude = async (months: number) => {
    const d = new Date();
    d.setMonth(d.getMonth() + months);
    const iso = d.toISOString().slice(0, 10);
    if (!confirm(`Self-exclude until ${iso}? You cannot place bets until then.`)) return;
    setSelfExclusionUntil(iso);
    setSaving(true);
    try {
      await authedJson('/api/user/limits', {
        method: 'POST',
        body: JSON.stringify({
          depositLimitDaily: depositDaily ? Number(depositDaily) : null,
          depositLimitWeekly: depositWeekly ? Number(depositWeekly) : null,
          depositLimitMonthly: depositMonthly ? Number(depositMonthly) : null,
          stakeLimitPerBet: stakeLimit ? Number(stakeLimit) : null,
          sessionTimeoutMinutes: sessionTimeout ? Number(sessionTimeout) : null,
          selfExclusionUntil: `${iso}T23:59:59Z`,
        }),
      });
      showToast(`Self-excluded until ${iso}`, 'success');
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-3 lg:p-5 space-y-4">
      <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-emerald-600" />
          <h1 className="text-base font-bold text-gray-900">Responsible Gambling</h1>
        </div>
        <p className="text-xs leading-relaxed text-gray-700">
          Set personal limits to keep gambling fun and safe. Deposit limits are checked each time
          you request a deposit. The per-bet stake limit is enforced server-side on every bet
          placement. Self-exclusion blocks all bet placement until the chosen date.
        </p>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-bold text-gray-900">Your limits</h2>
        {loading ? (
          <p className="text-xs text-gray-500">Loading...</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <LimitField label="Deposit cap (daily, ₹)" value={depositDaily} onChange={setDepositDaily} />
            <LimitField label="Deposit cap (weekly, ₹)" value={depositWeekly} onChange={setDepositWeekly} />
            <LimitField label="Deposit cap (monthly, ₹)" value={depositMonthly} onChange={setDepositMonthly} />
            <LimitField label="Max stake per bet (₹)" value={stakeLimit} onChange={setStakeLimit} />
            <LimitField
              label="Session timeout (minutes)"
              value={sessionTimeout}
              onChange={setSessionTimeout}
            />
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase text-gray-600">
                Self-exclusion until
              </label>
              <input
                type="date"
                value={selfExclusionUntil}
                onChange={(e) => setSelfExclusionUntil(e.target.value)}
                className="h-9 w-full rounded border border-gray-300 bg-white px-3 text-xs focus:border-[#0f2462] focus:outline-none"
              />
            </div>
          </div>
        )}

        <button
          onClick={save}
          disabled={saving || loading}
          className="mt-4 h-10 rounded bg-[#1a3da6] px-5 text-xs font-bold uppercase text-white hover:bg-[#0f2462] disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save limits'}
        </button>
      </div>

      <div className="rounded-lg border border-rose-200 bg-rose-50 p-5">
        <h2 className="mb-2 text-sm font-bold text-rose-800">Take a break</h2>
        <p className="mb-3 text-xs text-rose-700">
          One-click self-exclusion. You will not be able to place bets until the date expires.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => selfExclude(1)}
            className="rounded bg-rose-600 px-3 py-2 text-xs font-bold text-white hover:bg-rose-700"
          >
            1 month
          </button>
          <button
            onClick={() => selfExclude(3)}
            className="rounded bg-rose-600 px-3 py-2 text-xs font-bold text-white hover:bg-rose-700"
          >
            3 months
          </button>
          <button
            onClick={() => selfExclude(6)}
            className="rounded bg-rose-700 px-3 py-2 text-xs font-bold text-white hover:bg-rose-800"
          >
            6 months (recommended minimum)
          </button>
        </div>
      </div>
    </div>
  );
}

function LimitField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="mb-1 block text-[11px] font-bold uppercase text-gray-600">{label}</label>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="No limit"
        className="h-9 w-full rounded border border-gray-300 bg-white px-3 text-xs focus:border-[#0f2462] focus:outline-none"
      />
    </div>
  );
}
