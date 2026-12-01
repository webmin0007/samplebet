'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Zap, ListOrdered, Spade, User, ShoppingCart } from 'lucide-react';
import clsx from 'clsx';
import { useBetSlip } from '@/context/BetSlipContext';
import { MobileBetSlipSheet } from '@/components/BetSlip';

const bottomNavItems = [
  { label: 'Home', href: '/', icon: Home },
  { label: 'In-Play', href: '/in-play', icon: Zap },
  { label: 'My Bets', href: '/my-bets', icon: ListOrdered },
  { label: 'Casino', href: '/casino', icon: Spade },
  { label: 'Account', href: '/account', icon: User },
];

export function BottomNav() {
  const pathname = usePathname();
  const { selections } = useBetSlip();
  const [betSlipOpen, setBetSlipOpen] = useState(false);

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-white/95 shadow-[0_-8px_28px_rgba(19,37,26,.08)] backdrop-blur-sm lg:hidden">
        <div className="flex items-center justify-around">
          {bottomNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  'flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-bold transition-colors',
                  isActive ? 'text-[#117A53]' : 'text-gray-500 hover:text-gray-900'
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          {/* Bet slip floating button */}
          <button
            onClick={() => setBetSlipOpen(true)}
            className="relative flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-bold text-gray-500"
            aria-label="Open bet slip"
          >
            <ShoppingCart className="h-5 w-5" />
            {selections.length > 0 && (
              <span className="absolute right-1/4 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FACC15] px-1 text-[9px] font-extrabold text-gray-950">
                {selections.length}
              </span>
            )}
            <span>Slip</span>
          </button>
        </div>
      </nav>

      <MobileBetSlipSheet open={betSlipOpen} onClose={() => setBetSlipOpen(false)} />
    </>
  );
}

