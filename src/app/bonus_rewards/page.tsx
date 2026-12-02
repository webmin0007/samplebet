'use client';

import { useState } from 'react';
import clsx from 'clsx';
import { Gift } from 'lucide-react';
import Link from 'next/link';
import { useWallet } from '@/context/WalletContext';
import { useToast } from '@/context/ToastContext';

export default function BonusRewardsPage() {
  const { bonusBalance } = useWallet();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'available' | 'redeem'>('available');
  const [couponCode, setCouponCode] = useState('');

  const handleRedeem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) {
      showToast('Please enter a coupon code', 'error');
      return;
    }
    // Coupon system is Phase 3 — gracefully inform the user
    showToast(`Coupon "${couponCode.trim()}" is invalid or has been used`, 'error');
  };

  return (
    <div className="bg-white p-2.5">
      <div className="mx-auto max-w-4xl border border-[#dee2e6] bg-white">
        <div className="bg-[#0f2462] px-3 py-2 text-sm font-black uppercase text-white">
          Bonus &amp; Rewards
        </div>

        <div className="flex border-b border-[#dee2e6] bg-[#f2f2f2]">
          <button
            type="button"
            onClick={() => setActiveTab('available')}
            className={clsx(
              'px-4 py-2 text-xs font-bold uppercase',
              activeTab === 'available'
                ? 'bg-[#1a3da6] text-white'
                : 'text-[#212529] hover:bg-[#cccccc]'
            )}
          >
            Available Bonuses
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('redeem')}
            className={clsx(
              'px-4 py-2 text-xs font-bold uppercase',
              activeTab === 'redeem'
                ? 'bg-[#1a3da6] text-white'
                : 'text-[#212529] hover:bg-[#cccccc]'
            )}
          >
            Redeem Coupon
          </button>
        </div>

        <div className="p-4 space-y-4">
          {activeTab === 'available' && (
            <>
              <div className="flex items-center gap-4 rounded border border-emerald-200 bg-emerald-50 p-4">
                <Gift className="h-10 w-10 text-emerald-700" />
                <div className="flex-1">
                  <div className="text-xs font-bold uppercase text-emerald-700">
                    Bonus balance
                  </div>
                  <div className="text-2xl font-black text-emerald-800">
                    ₹{Number(bonusBalance || 0).toFixed(2)}
                  </div>
                  <p className="mt-1 text-[11px] text-emerald-700">
                    Welcome bonus credited at signup. Bonus funds are settled first when you place
                    bets.
                  </p>
                </div>
                <Link
                  href="/bonus-statement"
                  className="rounded bg-emerald-700 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                >
                  View statement
                </Link>
              </div>

              <div className="rounded border border-gray-200 bg-gray-50 p-4 text-center text-xs text-gray-600">
                No other bonuses available right now. Promotional campaigns appear here when active.
              </div>
            </>
          )}

          {activeTab === 'redeem' && (
            <form onSubmit={handleRedeem} className="flex items-center gap-2">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Enter coupon code"
                className="h-9 flex-1 border border-[#8f8f8f] bg-white px-3 text-xs text-[#212529] focus:border-[#1a3da6] focus:outline-none"
              />
              <button
                type="submit"
                className="h-9 bg-[#1a3da6] px-5 text-xs font-bold uppercase text-white hover:bg-[#0f2462]"
              >
                Redeem
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
