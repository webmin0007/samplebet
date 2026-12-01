'use client';

import Link from 'next/link';
import {
  ArrowDownToLine, ArrowLeftRight, ArrowUpFromLine, BarChart3, CheckCircle2,
  Clock, FileText, Gift, History, Info, Landmark, Lock, LogOut, Network,
  Scale, Settings, ShieldAlert, ShieldCheck, Star, User, X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useWallet } from '@/context/WalletContext';
import { useToast } from '@/context/ToastContext';

interface AccountDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function AccountDrawer({ open, onClose }: AccountDrawerProps) {
  const { user, logout } = useAuth();
  const { balance, bonusBalance, exposure } = useWallet();
  const { showToast } = useToast();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/45 transition-opacity"
        onClick={onClose}
      />

      {/* Drawer panel */}
      <aside className="relative z-10 flex h-full w-[310px] sm:w-[340px] flex-col bg-white shadow-2xl overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-gray-700" />
            <span className="text-sm font-bold text-gray-900 truncate max-w-[200px]">
              {user.username || user.name}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-800"
            aria-label="Close account drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Balance Information */}
        <div className="p-3.5 border-b border-gray-200">
          <div className="mb-2.5 flex items-center gap-2">
            <Landmark className="h-4 w-4 text-gray-700" />
            <span className="text-xs font-bold text-gray-900">Balance Information</span>
            <Info className="h-3.5 w-3.5 text-gray-800 fill-gray-800/10" />
          </div>

          <div className="rounded bg-gray-100 px-3 py-2 mb-2">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">BALANCE</p>
            <p className="text-sm font-bold text-[#1E8067]">
              ₹ {balance.toLocaleString('en-IN')}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 mb-3">
            <div className="rounded bg-gray-100 px-3 py-2">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">BONUS</p>
              <p className="text-xs font-bold text-gray-900">₹ {bonusBalance.toLocaleString('en-IN')}</p>
            </div>
            <div className="rounded bg-gray-100 px-3 py-2">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">NET EXPOSURE</p>
              <p className="text-xs font-bold text-red-600">₹ {exposure.toLocaleString('en-IN')}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/transactions/deposit"
              onClick={onClose}
              className="flex flex-col items-center justify-center rounded bg-[#22A849] py-2 text-white shadow-xs transition hover:bg-[#1B8A3B]"
            >
              <ArrowDownToLine className="h-4 w-4" />
              <span className="mt-0.5 text-[11px] font-bold">Deposit</span>
            </Link>
            <Link
              href="/transactions/withdraw"
              onClick={onClose}
              className="flex flex-col items-center justify-center rounded bg-[#DC2626] py-2 text-white shadow-xs transition hover:bg-[#B91C1C]"
            >
              <ArrowUpFromLine className="h-4 w-4" />
              <span className="mt-0.5 text-[11px] font-bold">Withdraw</span>
            </Link>
          </div>
        </div>

        {/* Statements */}
        <div className="py-1">
          <p className="px-4 py-1.5 text-[11px] font-semibold text-gray-500">Statements</p>
          <div className="divide-y divide-gray-100">
            <Link
              href="/transactions/my_transactions"
              onClick={onClose}
              className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-gray-800 hover:bg-gray-50"
            >
              <ArrowLeftRight className="h-4 w-4 text-gray-700" />
              <span>Transaction</span>
            </Link>
            <Link
              href="/my-bets"
              onClick={onClose}
              className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-gray-800 hover:bg-gray-50"
            >
              <Star className="h-4 w-4 text-gray-700" />
              <span>Open Bets</span>
            </Link>
            <Link
              href="/profit-loss"
              onClick={onClose}
              className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-gray-800 hover:bg-gray-50"
            >
              <BarChart3 className="h-4 w-4 text-gray-700" />
              <span>Betting Profit & Loss</span>
            </Link>
            <Link
              href="/account-statement"
              onClick={onClose}
              className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-gray-800 hover:bg-gray-50"
            >
              <FileText className="h-4 w-4 text-gray-700" />
              <span>Account Statement</span>
            </Link>
            <Link
              href="/affiliate_program"
              onClick={onClose}
              className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-gray-800 hover:bg-gray-50"
            >
              <Network className="h-4 w-4 text-gray-700" />
              <span>Affiliate Program</span>
            </Link>
            <Link
              href="/bonus-statement"
              onClick={onClose}
              className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-gray-800 hover:bg-gray-50"
            >
              <Gift className="h-4 w-4 text-gray-700" />
              <span>Bonus Statement</span>
            </Link>
            <Link
              href="/deposit-turnover"
              onClick={onClose}
              className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-gray-800 hover:bg-gray-50"
            >
              <Clock className="h-4 w-4 text-gray-700" />
              <span>Deposit Turnover</span>
            </Link>
            <Link
              href="/turnover_history"
              onClick={onClose}
              className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-gray-800 hover:bg-gray-50"
            >
              <History className="h-4 w-4 text-gray-700" />
              <span>Turnover History</span>
            </Link>
          </div>
        </div>

        {/* Account Settings */}
        <div className="border-t border-gray-200 py-1">
          <p className="px-4 py-1.5 text-[11px] font-semibold text-gray-500">Account Settings</p>
          <div className="divide-y divide-gray-100">
            <Link
              href="/my-profile"
              onClick={onClose}
              className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-gray-800 hover:bg-gray-50"
            >
              <Settings className="h-4 w-4 text-gray-700" />
              <span>Settings</span>
            </Link>
            <Link
              href="/stake-settings"
              onClick={onClose}
              className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-gray-800 hover:bg-gray-50"
            >
              <Settings className="h-4 w-4 text-gray-700" />
              <span>Stake Settings</span>
            </Link>
            <Link
              href="/my-profile?tab=2fa"
              onClick={onClose}
              className="flex items-center gap-3 bg-[#FEF08A]/70 px-4 py-2.5 text-xs font-semibold text-gray-900 hover:bg-[#FEF08A]"
            >
              <Lock className="h-4 w-4 text-gray-800" />
              <span>2FA</span>
            </Link>
          </div>
        </div>

        {/* Legal & Compliance */}
        <div className="border-t border-gray-200 py-1">
          <p className="px-4 py-1.5 text-[11px] font-semibold text-gray-500">Legal & Compliance</p>
          <div className="divide-y divide-gray-100">
            <Link
              href="/rules-regulation"
              onClick={onClose}
              className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-gray-800 hover:bg-gray-50"
            >
              <Scale className="h-4 w-4 text-gray-700" />
              <span>Rules & Regulations</span>
            </Link>
            <Link
              href="/exclusion-policy"
              onClick={onClose}
              className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-gray-800 hover:bg-gray-50"
            >
              <ShieldAlert className="h-4 w-4 text-gray-700" />
              <span>Exclusion Policy</span>
            </Link>
            <Link
              href="/responsible-gambling"
              onClick={onClose}
              className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-gray-800 hover:bg-gray-50"
            >
              <CheckCircle2 className="h-4 w-4 text-gray-700" />
              <span>Responsible Gambling</span>
            </Link>
            <Link
              href="/privacy-policy"
              onClick={onClose}
              className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-gray-800 hover:bg-gray-50"
            >
              <ShieldCheck className="h-4 w-4 text-gray-700" />
              <span>Privacy Policy</span>
            </Link>
          </div>
        </div>

        {/* Account Actions */}
        <div className="border-t border-gray-200 py-1">
          <p className="px-4 py-1.5 text-[11px] font-semibold text-gray-500">Account Actions</p>
          <div className="divide-y divide-gray-100">
            <Link
              href="/change_password"
              onClick={onClose}
              className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-gray-800 hover:bg-gray-50"
            >
              <Lock className="h-4 w-4 text-gray-700" />
              <span>Change Password</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                onClose();
                logout();
                showToast('Signed out successfully', 'success');
              }}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-xs font-semibold text-gray-800 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Bottom Contact Us */}
        <div className="mt-auto border-t border-gray-200 p-3 text-center">
          <p className="mb-2 text-[11px] text-gray-600">Register online and play online</p>
          <button
            type="button"
            onClick={() => {
              showToast('Opening WhatsApp support (demo)', 'success');
            }}
            className="flex w-full flex-col items-center justify-center gap-1 rounded bg-[#243B47] py-2.5 text-white transition hover:bg-[#1b2d36]"
          >
            <span className="text-xs font-bold">Contact Us</span>
            <span className="flex h-6 w-6 items-center justify-center rounded bg-white/15">
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white" xmlns="http://www.w3.org/2000/svg">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
            </span>
          </button>
        </div>
      </aside>
    </div>
  );
}
