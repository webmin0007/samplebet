'use client';

import { useState } from 'react';
import { X, UserPlus } from 'lucide-react';

type DownlineRole = 'admin' | 'master' | 'agent' | 'user';

interface CreateDownlineModalProps {
  open: boolean;
  onClose: () => void;
  role: DownlineRole;
  onSubmit: (data: {
    username: string;
    email: string;
    password: string;
    phone: string;
    commissionPct: number;
  }) => Promise<{ success: boolean; message?: string }>;
}

const ROLE_LABEL: Record<DownlineRole, string> = {
  admin: 'Admin',
  master: 'Master',
  agent: 'Agent',
  user: 'Player',
};

export function CreateDownlineModal({ open, onClose, role, onSubmit }: CreateDownlineModalProps) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [commission, setCommission] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const requiresCommission = role !== 'user';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Username and password are required');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    const commissionPct = requiresCommission ? Number(commission) : 0;
    if (requiresCommission && (isNaN(commissionPct) || commissionPct < 0 || commissionPct > 100)) {
      setError('Commission must be between 0 and 100');
      return;
    }

    setLoading(true);
    const result = await onSubmit({
      username: username.trim(),
      email: email.trim(),
      password,
      phone: phone.trim(),
      commissionPct,
    });
    setLoading(false);

    if (result.success) {
      setUsername('');
      setEmail('');
      setPassword('');
      setPhone('');
      setCommission('');
      onClose();
    } else {
      setError(result.message || 'Create failed');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <div className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-sky-600" />
            <h2 className="text-sm font-bold text-slate-900">Create {ROLE_LABEL[role]}</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded p-1 hover:bg-slate-100">
            <X className="h-4 w-4 text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 p-5">
          <div>
            <label className="text-[11px] font-semibold uppercase text-slate-600">Username *</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
              placeholder="e.g. agent_john"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold uppercase text-slate-600">Email *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
              placeholder="e.g. john@example.com"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold uppercase text-slate-600">Password *</label>
            <input
              type="text"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm font-mono focus:border-amber-500 focus:outline-none"
              placeholder="min 6 characters"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold uppercase text-slate-600">Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
              placeholder="10-digit mobile"
            />
          </div>

          {requiresCommission && (
            <div>
              <label className="text-[11px] font-semibold uppercase text-slate-600">
                Commission % (your share of their loss)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={commission}
                onChange={(e) => setCommission(e.target.value)}
                className="mt-1 w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
                placeholder="e.g. 20"
              />
            </div>
          )}

          {error && (
            <div className="rounded-md bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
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
              className="rounded bg-sky-600 px-4 py-2 text-xs font-bold text-white hover:bg-sky-700 disabled:opacity-50"
            >
              {loading ? 'Creating...' : `Create ${ROLE_LABEL[role]}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
