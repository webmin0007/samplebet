'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Gift, Megaphone, Sparkles, Tag, Timer } from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

interface Promotion {
  id: string;
  title: string;
  category: 'Sportsbook' | 'Casino' | 'Special Bonus' | 'VIP';
  badge: string;
  badgeColor: string;
  description: string;
  wagering: string;
  validity: string;
  code: string;
  img: string;
}

const promotionsList: Promotion[] = [
  {
    id: 'promo-1',
    title: '100% First Deposit Welcome Bonus up to ₹10,000',
    category: 'Special Bonus',
    badge: 'WELCOME BONUS',
    badgeColor: 'bg-emerald-600',
    description: 'Double your initial bankroll on your very first deposit. Valid on all exchange cricket and sportsbook markets.',
    wagering: '10x Wagering on min odds 1.60',
    validity: 'Valid for 30 days after registration',
    code: 'WELCOME100',
    img: '/assets/extractpics-files/MY-FANTASY-02-extractpics.gif',
  },
  {
    id: 'promo-2',
    title: '10% Daily Live Casino & Slot Cashback',
    category: 'Casino',
    badge: 'DAILY CASHBACK',
    badgeColor: 'bg-purple-600',
    description: 'Receive 10% instant rebate on net casino losses every day directly into your real money wallet balance.',
    wagering: '1x Wagering before withdrawal',
    validity: 'Credited daily at 00:00 GMT',
    code: 'CASHBACK10',
    img: '/assets/extractpics-files/__ROOSTER-KNOCKOUT-extractpics.webp',
  },
  {
    id: 'promo-3',
    title: 'Refer a Friend & Earn ₹500 Instant Cash',
    category: 'Special Bonus',
    badge: 'REFERRAL',
    badgeColor: 'bg-blue-600',
    description: 'Invite your friends to LOTUS777 and get ₹500 cash credited when they deposit ₹1,000 or more.',
    wagering: 'No wagering requirement',
    validity: 'Unlimited referrals allowed',
    code: 'FRIEND500',
    img: '/assets/extractpics-files/__MONEY-HEIST-extractpics.webp',
  },
  {
    id: 'promo-4',
    title: 'Weekly Free Bet ₹2,500 on T20 Leagues',
    category: 'Sportsbook',
    badge: 'SPORTSBOOK',
    badgeColor: 'bg-amber-600',
    description: 'Place 5 cricket accumulator or single bets during the week and get a free ₹2,500 bet every Monday.',
    wagering: 'Min odds 1.75 on Free Bet',
    validity: 'Valid each week',
    code: 'FREEBET2500',
    img: '/assets/extractpics-files/cricket-sidebar-icon-C5omyrdc-extractpics.svg',
  },
  {
    id: 'promo-5',
    title: 'VIP High Roller Loyalty Club Rebates',
    category: 'VIP',
    badge: 'VIP CLUB',
    badgeColor: 'bg-rose-600',
    description: 'Exclusive tier rewards for loyal players, dedicated 24/7 VIP manager, and higher withdrawal limits.',
    wagering: 'Custom VIP Terms',
    validity: 'Lifetime tier status',
    code: 'VIPCLUB',
    img: '/assets/extractpics-files/__GOLDEN-GARUDA-1000-extractpics.webp',
  },
];

const categories = ['All', 'Sportsbook', 'Casino', 'Special Bonus', 'VIP'];

export default function PromotionsPage() {
  const router = useRouter();
  const { isLoggedIn } = useAuth();
  const { showToast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Guard: Redirect non-logged-in users to /login
  useEffect(() => {
    if (!isLoggedIn) {
      showToast('Please log in to view exclusive promotions', 'error');
      router.replace('/login?redirect=/promotions');
    }
  }, [isLoggedIn, router, showToast]);

  if (!isLoggedIn) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center p-8 text-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#117A53] border-t-transparent" />
        <p className="mt-3 text-xs font-semibold text-gray-600">Redirecting to login...</p>
      </div>
    );
  }

  const filtered = promotionsList.filter(
    (p) => selectedCategory === 'All' || p.category === selectedCategory
  );

  return (
    <div className="space-y-3 p-2.5 lg:p-3">
      {/* Top Emerald Header */}
      <div className="flex items-center justify-between rounded-lg bg-[#117A53] px-4 py-3 text-white shadow-sm">
        <div className="flex items-center gap-2.5">
          <Megaphone className="h-5 w-5 text-[#FACC15]" />
          <div>
            <h1 className="text-base font-black uppercase tracking-wide">Promotions & Offers</h1>
            <p className="text-[11px] text-emerald-100">
              Exclusive deposit bonuses, daily cashback rewards, and VIP benefits
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-200">
          <Sparkles className="h-4 w-4" />
          <span>Active Offers</span>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="scrollbar-hide flex items-center gap-2 overflow-x-auto rounded-lg border border-gray-200 bg-white p-2 shadow-sm">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={clsx(
              'shrink-0 rounded-full px-3.5 py-1 text-xs font-bold transition',
              selectedCategory === cat
                ? 'bg-[#117A53] text-white shadow-sm'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Promo Cards Grid */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {filtered.map((promo) => (
          <div
            key={promo.id}
            className="flex flex-col justify-between overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
          >
            <div className="p-4">
              <div className="flex items-center justify-between">
                <span
                  className={clsx(
                    'rounded-full px-2.5 py-0.5 text-[10px] font-extrabold text-white',
                    promo.badgeColor
                  )}
                >
                  {promo.badge}
                </span>
                <span className="flex items-center gap-1 text-[11px] font-semibold text-gray-500">
                  <Timer className="h-3.5 w-3.5" />
                  {promo.validity}
                </span>
              </div>

              <h2 className="mt-2 text-sm font-extrabold text-gray-900 leading-snug">
                {promo.title}
              </h2>
              <p className="mt-1 text-xs text-gray-600 leading-relaxed">
                {promo.description}
              </p>

              <div className="mt-3 flex items-center gap-2 rounded bg-gray-50 p-2 text-[11px] font-medium text-gray-700 border border-gray-100">
                <Tag className="h-3.5 w-3.5 text-[#117A53]" />
                <span>{promo.wagering}</span>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50/80 px-4 py-2.5">
              <span className="text-xs font-bold font-mono text-gray-700">
                Code: <span className="text-emerald-700">{promo.code}</span>
              </span>
              <button
                onClick={() => showToast(`Promotion code ${promo.code} activated!`, 'success')}
                className="rounded-md bg-[#117A53] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#0E6645]"
              >
                Claim Now
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
