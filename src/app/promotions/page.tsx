'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Tag, Timer } from 'lucide-react';
import clsx from 'clsx';
import { useToast } from '@/context/ToastContext';

interface Promotion {
  id: string;
  title: string;
  category: 'Sportsbook' | 'Casino' | 'Special Bonus' | 'VIP';
  badge: string;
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
    description:
      'Double your initial bankroll on your first deposit. Valid on all Rudra777 exchange cricket and sportsbook markets.',
    wagering: '10x Wagering on min odds 1.60',
    validity: 'Valid for 30 days',
    code: 'WELCOME100',
    img: '/assets/extractpics-files/GARUDA-extractpics.png',
  },
  {
    id: 'promo-2',
    title: '10% Daily Live Casino & Slot Cashback',
    category: 'Casino',
    badge: 'DAILY CASHBACK',
    description:
      'Receive 10% instant rebate on net casino losses every day directly into your wallet balance.',
    wagering: '1x Wagering before withdrawal',
    validity: 'Credited daily at 00:00 GMT',
    code: 'CASHBACK10',
    img: '/assets/extractpics-files/99HUB STICKER-extractpics.png',
  },
  {
    id: 'promo-3',
    title: 'Refer a Friend & Earn ₹500 Instant Cash',
    category: 'Special Bonus',
    badge: 'REFERRAL',
    description:
      'Invite friends to Rudra777 and receive ₹500 cash credited when they complete their first deposit.',
    wagering: 'No wagering requirement',
    validity: 'Unlimited referrals',
    code: 'FRIEND500',
    img: '/assets/extractpics-files/__MONEY-HEIST-extractpics.webp',
  },
  {
    id: 'promo-4',
    title: 'Weekly Free Bet ₹2,500 on Cricket Leagues',
    category: 'Sportsbook',
    badge: 'SPORTSBOOK',
    description:
      'Place 5 cricket exchange or premium bets during the week and unlock a ₹2,500 bonus reward.',
    wagering: 'Min odds 1.75',
    validity: 'Valid weekly',
    code: 'FREEBET2500',
    img: '/assets/extractpics-files/ROADSTER-extractpics.png',
  },
  {
    id: 'promo-5',
    title: 'VIP High Roller Loyalty Club Rebates',
    category: 'VIP',
    badge: 'VIP CLUB',
    description:
      'Exclusive tier rewards, dedicated VIP support, and elevated withdrawal limits.',
    wagering: 'Custom VIP Terms',
    validity: 'Lifetime status',
    code: 'VIPCLUB',
    img: '/assets/extractpics-files/DHAMAKAkkkk-extractpics.png',
  },
];

const categories = ['All', 'Sportsbook', 'Casino', 'Special Bonus', 'VIP'];

export default function PromotionsPage() {
  const { showToast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filtered = promotionsList.filter(
    (p) => selectedCategory === 'All' || p.category === selectedCategory
  );

  return (
    <div className="bg-white p-2.5 space-y-2.5">
      <div className="flex items-center justify-between bg-[#0f2462] px-3 py-2 text-white">
        <h1 className="text-sm font-black uppercase">Promotions &amp; Offers</h1>
        <span className="rounded bg-[#fab418] px-2 py-0.5 text-[10px] font-black text-black">
          {filtered.length} Active
        </span>
      </div>

      <div className="custom-scrollbar flex items-center gap-1 overflow-x-auto bg-[#cccccc] p-1">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={clsx(
              'shrink-0 px-3.5 py-1.5 text-xs font-bold uppercase',
              selectedCategory === cat
                ? 'bg-[#0f2462] text-white'
                : 'bg-white text-[#212529] hover:bg-[#f2f2f2]'
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((promo) => (
          <div
            key={promo.id}
            className="flex flex-col justify-between overflow-hidden border border-[#dee2e6] bg-white shadow-xs"
          >
            <div>
              <div className="relative h-36 w-full bg-[#0f2462]">
                <Image
                  src={promo.img}
                  alt={promo.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <span className="absolute left-2 top-2 bg-[#fab418] px-2 py-0.5 text-[10px] font-black uppercase text-black">
                  {promo.badge}
                </span>
              </div>
              <div className="p-3">
                <div className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-[#343a40]">
                  <Timer className="h-3.5 w-3.5 text-[#1a3da6]" />
                  <span>{promo.validity}</span>
                </div>
                <h2 className="text-sm font-black text-[#0f2462]">{promo.title}</h2>
                <p className="mt-1 text-xs text-[#343a40]">{promo.description}</p>
                <div className="mt-2.5 flex items-center gap-1.5 border border-[#dee2e6] bg-[#f2f2f2] px-2.5 py-1.5 text-[11px] font-semibold text-[#212529]">
                  <Tag className="h-3.5 w-3.5 text-[#1a3da6]" />
                  <span>{promo.wagering}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#dee2e6] bg-[#f2f2f2] px-3 py-2">
              <span className="font-mono text-xs font-bold text-[#212529]">
                Code: <span className="text-[#1a3da6]">{promo.code}</span>
              </span>
              <button
                type="button"
                onClick={() => showToast(`Promotion ${promo.code} claimed (demo)`, 'success')}
                className="bg-[#1a3da6] px-3 py-1.5 text-xs font-bold uppercase text-white hover:bg-[#0f2462]"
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
