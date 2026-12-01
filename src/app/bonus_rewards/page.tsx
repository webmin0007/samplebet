'use client';

import { useState } from 'react';
import { useToast } from '@/context/ToastContext';

export default function BonusRewardsPage() {
  const { showToast } = useToast();
  const [couponCode, setCouponCode] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) {
      showToast('Please enter a coupon code', 'error');
      return;
    }
    showToast(`No bonus found for coupon "${couponCode.trim()}" (demo)`, 'error');
  };

  return (
    <div className="p-3 lg:p-5">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-3 text-base font-bold text-gray-900">
          Redeem bonus with coupon code
        </h1>

        <form onSubmit={handleSearch} className="mb-4 flex items-center gap-2">
          <input
            type="text"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value)}
            placeholder="Enter coupon code"
            className="h-10 flex-1 rounded border border-gray-200 bg-white px-3 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#243B47] focus:outline-none shadow-2xs"
          />
          <button
            type="submit"
            className="h-10 rounded bg-[#243B47] px-5 text-xs font-bold text-white shadow-sm transition hover:bg-[#1b2d36]"
          >
            Search
          </button>
        </form>

        <div className="flex h-20 items-center justify-center rounded-lg border border-gray-200 bg-white shadow-sm">
          <p className="text-sm font-semibold text-gray-800">
            No pending bonus to claim
          </p>
        </div>
      </div>
    </div>
  );
}
