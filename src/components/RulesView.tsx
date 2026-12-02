'use client';

import { useState } from 'react';
import clsx from 'clsx';

interface RuleCategory {
  id: string;
  label: string;
  rules: string[];
}

const RULE_CATEGORIES: RuleCategory[] = [
  {
    id: 'cricket',
    label: 'Cricket',
    rules: [
      '1. All Match Odds bets are settled strictly on the official match result including Super Over in limited-over ties.',
      '2. If a ball is not bowled during a competition, series or match, all bets are void except unconditionally determined markets.',
      '3. In Test matches, if the match is not scheduled to be completed within 5 days of original completion, un-determined bets are voided.',
      '4. If a match is shortened by weather, bets settle according to official Duckworth-Lewis-Stern (DLS) outcomes.',
      '5. Bookmaker markets carry 0% commission on net winnings.',
    ],
  },
  {
    id: 'football',
    label: 'Football',
    rules: [
      '1. All Football Match Odds and Over/Under Goal markets settle on 90 minutes regulation play plus referee stoppage time.',
      '2. Extra time and penalty shootouts are excluded unless explicitly specified in the market title.',
      '3. If a fixture is postponed and not played within 48 hours of scheduled kick-off, unmatched and unsettled bets are voided.',
    ],
  },
  {
    id: 'tennis',
    label: 'Tennis',
    rules: [
      '1. If a player retires or is disqualified after at least one full set is completed, the advancing player is settled as winner.',
      '2. If retirement occurs prior to completion of the first set, all Match Odds bets are voided.',
      '3. All bets stand regardless of changes to scheduled court surface or match schedule.',
    ],
  },
  {
    id: 'horse-racing',
    label: 'Horse Racing',
    rules: [
      '1. Markets settle on the official weigh-in and steward confirmation.',
      '2. Rule 4 deductions apply to winning bets when runners are withdrawn before the start.',
      '3. Dead-heat rules apply where two or more horses finish in an official tie.',
    ],
  },
  {
    id: 'greyhound',
    label: 'Greyhound',
    rules: [
      '1. Individual race markets settle on official photo-finish and track steward results.',
      '2. Vacant trap or withdrawn runner rules apply prior to trap opening.',
      '3. Abandoned or void races result in full stake refunds.',
    ],
  },
  {
    id: 'binary',
    label: 'Binary',
    rules: [
      '1. Binary options settle strictly against the timestamped live market feed price at expiry.',
      '2. Strike price is locked at the exact second the order is accepted by the exchange.',
      '3. If closing price equals strike price, stakes are refunded in full.',
    ],
  },
  {
    id: 'fancy',
    label: 'Fancy',
    rules: [
      '1. All session and fancy bets settle strictly on official tournament scorecards.',
      '2. Uncompleted session overs due to rain or match abandonment are voided.',
      '3. Batsman run fancy stands valid once the batsman faces at least one legal delivery.',
      '4. Session fancy bets cannot be cancelled once matched.',
    ],
  },
  {
    id: 'sportbook',
    label: 'Sportbook',
    rules: [
      '1. Premium Sportsbook markets settle on official governing body statistics.',
      '2. Cashout availability depends on live market liquidity and active match state.',
      '3. Minimum single stake is ₹100; maximum stake is displayed per market.',
    ],
  },
  {
    id: 'deposit-withdraw',
    label: 'Deposit & Withdraw',
    rules: [
      '1. Minimum deposit is ₹100; maximum single deposit via Bank/UPI is ₹5,00,000.',
      '2. Deposits require 50% wagering turnover prior to withdrawal eligibility.',
      '3. Minimum withdrawal is ₹500 and is processed directly to the registered bank/crypto account.',
    ],
  },
];

export function RulesView() {
  const [activeTab, setActiveTab] = useState<string>('cricket');
  const current = RULE_CATEGORIES.find((c) => c.id === activeTab) || RULE_CATEGORIES[0];

  return (
    <div className="bg-white p-2.5 space-y-2.5">
      <div className="bg-[#0f2462] px-3 py-2 text-white">
        <h1 className="text-sm font-black uppercase">Rules &amp; Regulations</h1>
      </div>

      {/* Category Tabs */}
      <div className="custom-scrollbar flex items-center gap-1 overflow-x-auto bg-[#cccccc] p-1">
        {RULE_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveTab(cat.id)}
            className={clsx(
              'shrink-0 px-3.5 py-1.5 text-xs font-bold uppercase',
              activeTab === cat.id
                ? 'bg-[#0f2462] text-white'
                : 'bg-white text-[#212529] hover:bg-[#f2f2f2]'
            )}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Rules Card */}
      <div className="border border-[#dee2e6] bg-white p-4">
        <h2 className="mb-3 border-b border-[#dee2e6] pb-2 text-sm font-black uppercase text-[#0f2462]">
          {current.label} Rules
        </h2>
        <ol className="space-y-2.5 text-xs leading-relaxed text-[#212529]">
          {current.rules.map((line, i) => (
            <li key={i} className="font-medium">
              {line}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
