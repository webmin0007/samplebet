'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowDownCircle, ArrowUpCircle, Banknote, Building2, CheckCircle2,
  CreditCard, LogOut, ShieldCheck, User, Wallet,
} from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '@/context/AuthContext';
import { useWallet } from '@/context/WalletContext';
import { useToast } from '@/context/ToastContext';
import { Modal } from '@/components/ui/Modal';
import { SkeletonCard, SkeletonGate } from '@/components/ui/Skeleton';

export default function AccountPage() {
  const router = useRouter();
  const { user, isLoggedIn, logout } = useAuth();
  const { balance, exposure, transactions } = useWallet();
  const { showToast } = useToast();
  const [depositOpen, setDepositOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [depositMethod, setDepositMethod] = useState<'upi' | 'bank'>('upi');
  const [depositAmount, setDepositAmount] = useState('1000');

  useEffect(() => {
    if (!isLoggedIn) {
      showToast('Please log in to access your account', 'error');
      router.push('/login?redirect=/account');
    }
  }, [isLoggedIn, router, showToast]);

  if (!isLoggedIn) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center p-4">
        <div className="text-center text-sm text-gray-500">Redirecting to login...</div>
      </div>
    );
  }

  return (
    <div className="space-y-3 p-2.5 lg:p-4">
      <SkeletonGate
        fallback={
          <div className="space-y-3">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        }
      >
        {/* Profile Card */}
        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-[4px] bg-[#0f2462] text-lg font-black text-white">
                {user.name.slice(0, 1)}
              </div>
              <div>
                <h1 className="text-base font-extrabold text-gray-900">{user.name}</h1>
                <p className="text-xs text-gray-500">Account ID: {user.id}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-[4px] border border-[#1a3da6]/30 bg-[#eef2ff] px-3 py-1 text-xs font-bold text-[#0f2462]">
                <ShieldCheck className="h-4 w-4" />
                Verified Demo Player
              </div>
              <button
                onClick={() => {
                  logout();
                  showToast('Logged out successfully', 'success');
                  router.push('/');
                }}
                className="flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-bold text-red-600 hover:bg-red-100 transition shadow-xs"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>

        {/* Wallet Overview & Actions */}
        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-[#0f2462]" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-700">
                Wallet & Exposure
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-3.5">
              <p className="text-xs font-semibold text-gray-500">Available Balance</p>
              <p className="mt-1 text-2xl font-black text-gray-900">
                ₹{balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-3.5">
              <p className="text-xs font-semibold text-gray-500">Current Exposure</p>
              <p className="mt-1 text-2xl font-black text-red-600">
                ₹{exposure.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>

          <div className="mt-3 flex gap-2">
            <button
              onClick={() => setDepositOpen(true)}
              className="flex flex-1 items-center justify-center gap-2 rounded-[4px] bg-[#008000] py-2.5 text-xs font-bold text-white shadow transition hover:bg-[#006600]"
            >
              <ArrowDownCircle className="h-4 w-4" />
              Deposit Funds
            </button>
            <button
              onClick={() => setWithdrawOpen(true)}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white py-2.5 text-xs font-bold text-gray-800 shadow-sm transition hover:bg-gray-50"
            >
              <ArrowUpCircle className="h-4 w-4" />
              Withdraw Funds
            </button>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-200 bg-gray-50 px-4 py-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-700">
              Transaction History
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-gray-200 bg-white text-left font-bold text-gray-500">
                  <th className="px-4 py-2.5">Date</th>
                  <th className="px-4 py-2.5">Type</th>
                  <th className="px-4 py-2.5">Description</th>
                  <th className="px-4 py-2.5 text-right">Amount</th>
                  <th className="px-4 py-2.5 text-right">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {transactions.map((tx) => {
                  const isPlus = tx.type === 'deposit' || tx.type === 'win';
                  return (
                    <tr key={tx.id} className="hover:bg-gray-50">
                      <td className="px-4 py-2.5 text-gray-500">{tx.date}</td>
                      <td className="px-4 py-2.5">
                        <span
                          className={clsx(
                            'rounded px-1.5 py-0.5 text-[9px] font-extrabold uppercase',
                            tx.type === 'deposit' && 'bg-emerald-100 text-emerald-800',
                            tx.type === 'withdrawal' && 'bg-rose-100 text-rose-800',
                            tx.type === 'bet' && 'bg-amber-100 text-amber-800',
                            tx.type === 'win' && 'bg-emerald-100 text-emerald-800'
                          )}
                        >
                          {tx.type}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 font-medium text-gray-800">{tx.description}</td>
                      <td
                        className={clsx(
                          'px-4 py-2.5 text-right font-bold',
                          isPlus ? 'text-[#008000]' : 'text-[#FF0000]'
                        )}
                      >
                        {isPlus ? '+' : '-'}₹{tx.amount.toFixed(2)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-bold text-gray-800">
                        ₹{tx.balance.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </SkeletonGate>

      {/* Deposit Modal */}
      <Modal open={depositOpen} onClose={() => setDepositOpen(false)} title="Deposit Funds (Demo)">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setDepositOpen(false);
            showToast(`₹${depositAmount} deposit request submitted (demo)`, 'success');
          }}
          className="space-y-3 text-xs"
        >
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setDepositMethod('upi')}
              className={clsx(
                'flex items-center justify-center gap-2 rounded-lg border py-2.5 font-bold',
                depositMethod === 'upi'
                  ? 'border-[#0f2462] bg-[#eef2ff] text-[#0f2462]'
                  : 'border-gray-300 text-gray-600'
              )}
            >
              <Banknote className="h-4 w-4" />
              UPI Transfer
            </button>
            <button
              type="button"
              onClick={() => setDepositMethod('bank')}
              className={clsx(
                'flex items-center justify-center gap-2 rounded-lg border py-2.5 font-bold',
                depositMethod === 'bank'
                  ? 'border-[#0f2462] bg-[#eef2ff] text-[#0f2462]'
                  : 'border-gray-300 text-gray-600'
              )}
            >
              <Building2 className="h-4 w-4" />
              Bank Transfer
            </button>
          </div>

          <div>
            <label className="mb-1 block font-semibold text-gray-700">Deposit Amount (₹)</label>
            <input
              type="number"
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value)}
              className="h-10 w-full rounded border border-gray-300 bg-white px-3 text-sm font-bold text-gray-900 focus:border-[#0f2462] focus:outline-none"
            />
          </div>

          <div className="flex gap-1.5">
            {[500, 1000, 5000, 10000, 25000].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setDepositAmount(String(amt))}
                className="flex-1 rounded-[4px] border border-gray-300 py-1.5 text-[11px] font-bold text-gray-700 hover:border-[#0f2462] hover:text-[#0f2462]"
              >
                ₹{amt >= 1000 ? `${amt / 1000}K` : amt}
              </button>
            ))}
          </div>

          <button
            type="submit"
            className="mt-2 h-10 w-full rounded-[4px] bg-[#008000] font-bold text-white hover:bg-[#006600]"
          >
            Confirm Deposit
          </button>
        </form>
      </Modal>

      {/* Withdraw Modal */}
      <Modal open={withdrawOpen} onClose={() => setWithdrawOpen(false)} title="Withdraw Funds (Demo)">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setWithdrawOpen(false);
            showToast('Withdrawal request submitted for processing (demo)', 'success');
          }}
          className="space-y-3 text-xs"
        >
          <div>
            <label className="mb-1 block font-semibold text-gray-700">Withdrawal Amount (₹)</label>
            <input
              type="number"
              placeholder="Min ₹500"
              className="h-10 w-full rounded border border-gray-300 bg-white px-3 text-sm font-bold text-gray-900 focus:border-[#0f2462] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-gray-700">Bank Account Number</label>
            <input
              type="text"
              placeholder="Enter Account Number"
              className="h-10 w-full rounded border border-gray-300 bg-white px-3 text-xs text-gray-900 focus:border-[#0f2462] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-gray-700">IFSC Code</label>
            <input
              type="text"
              placeholder="e.g. HDFC0000123"
              className="h-10 w-full rounded border border-gray-300 bg-white px-3 text-xs text-gray-900 focus:border-[#0f2462] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="mt-2 h-10 w-full rounded bg-[#DC2626] font-bold text-white hover:bg-[#B91C1C]"
          >
            Submit Withdrawal Request
          </button>
        </form>
      </Modal>
    </div>
  );
}
