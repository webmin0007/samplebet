'use client';

import { useState } from 'react';
import { ChevronDown, FileText, HelpCircle } from 'lucide-react';
import clsx from 'clsx';

interface RuleSection {
  id: string;
  title: string;
  content: string[];
}

const ruleSections: RuleSection[] = [
  {
    id: 'deposit-bonus',
    title: 'Deposit bonus',
    content: [
      '1. Welcome bonus is applicable only on the first verified deposit per player account.',
      '2. Bonus credits require a minimum wagering turnover on odds of 1.50 or higher before withdrawal eligibility.',
      '3. Exploitation or hedging between multiple synchronized accounts will lead to permanent forfeit of bonus winnings.',
    ],
  },
  {
    id: 'deposit-wagering',
    title: 'Deposit wagering',
    content: [
      'All the deposits require 50% wagering',
      'e.g: If you deposit 100 then required wagering = 50',
      'Please refer to Deposit turnover report for progress of wagering on each deposit.',
    ],
  },
  {
    id: 'deposit-limits',
    title: 'Deposit limits',
    content: [
      '1. Minimum single deposit amount is ₹100.',
      '2. Maximum single deposit amount via UPI/NetBanking is ₹5,00,000.',
      '3. Instant payment gateway approval with 24/7 transaction processing and zero transaction surcharge.',
    ],
  },
  {
    id: 'withdraw-limits',
    title: 'Withdraw limits',
    content: [
      '1. Minimum single withdrawal amount is ₹500.',
      '2. Maximum daily withdrawal ceiling is ₹10,00,000 across verified payment channels.',
      '3. Withdrawals are processed directly to the registered account holder bank or UPI details within 15-30 minutes.',
    ],
  },
  {
    id: 'fancy-market-rules',
    title: 'Fancy market rules',
    content: [
      '1. All session and fancy bets are settled strictly as per the official ICC or tournament scorecard.',
      '2. In case of rain interruption or truncated overs, uncompleted session fancy markets will be voided and stakes returned.',
      '3. Pass/Fail and Session markets cannot be canceled once accepted on the server.',
      '4. Batsman runs fancy is valid once the batsman faces at least one legal delivery.',
    ],
  },
  {
    id: 'icc-womens-t20',
    title: "Icc women's t20 world cup final special 2026",
    content: [
      '1. All outright tournament bets remain active regardless of rescheduling within the designated ICC window.',
      '2. Super Over runs count toward tournament match winner selection only and not towards player individual fancy totals.',
      '3. Dead heat reduction rules apply if joint champions are crowned.',
    ],
  },
  {
    id: 'bookmaker',
    title: 'Bookmaker',
    content: [
      '1. Bookmaker markets operate with 0% commission on net profit.',
      '2. All bets confirmed before market suspension are final and binding.',
      '3. Official umpire signals determine boundary, wide, no-ball, and wicket settlements.',
    ],
  },
  {
    id: 'football-fancy',
    title: 'Football fancy',
    content: [
      '1. All football matches are settled based on 90 minutes regulation play plus referee injury time.',
      '2. Extra time and penalty shootouts do not count unless the market explicitly specifies "Includes Extra Time".',
      '3. Corner and booking point markets are settled directly from official league match summaries.',
    ],
  },
  {
    id: 'lunch-favourite',
    title: 'Lunch favourite',
    content: [
      '1. Settled on the match position at the official lunch adjournment in Test cricket matches.',
      '2. A minimum of 25 overs must be completed in the first session for the market to stand valid.',
    ],
  },
  {
    id: 'speed-cash-rules',
    title: 'Speed cash rules',
    content: [
      '1. Speed Cash withdrawals are prioritized and processed within 15 minutes of request submission.',
      '2. Player must have completed full KYC verification and fulfilled minimum 50% deposit turnover.',
      '3. Maximum single Speed Cash withdrawal request is ₹1,00,000.',
    ],
  },
  {
    id: 'genie-combo-special',
    title: 'Genie combo special',
    content: [
      '1. Genie Combo bets combine selections across multiple live sports with enhanced boosted multiplier payouts.',
      '2. All legs within the combo must settle as a win for the combo payout to trigger.',
      '3. If any single leg is canceled or voided, the combo automatically recalculates odds for the remaining active legs.',
    ],
  },
  {
    id: 'wbbl-tournament-rules',
    title: 'Wbbl tournament rules',
    content: [
      '1. Minimum 5 overs per side must be completed in rain-affected games to constitute an official match result.',
      '2. Super Over decides tied matches for match odds market settlement.',
      '3. Player of the Match is settled strictly as per official Cricket Australia presentation.',
    ],
  },
  {
    id: 'big-bash-league',
    title: 'Big bash league',
    content: [
      '1. All BBL match odds are settled on the official match result including Super Over.',
      '2. Most sixes market: in the event of an equal number of sixes hit by both teams, tie odds apply.',
      '3. Innings runs fancy markets are voided if total match overs are reduced before innings commencement.',
    ],
  },
  {
    id: 'politic',
    title: 'Politic',
    content: [
      '1. Political election markets are settled on the official declaration by the Election Commission or governing agency.',
      '2. Subsequent legal petitions or recount announcements do not overturn settled markets unless confirmed within 24 hours of declaration.',
    ],
  },
  {
    id: 'ashes-special',
    title: 'Ashes special',
    content: [
      '1. Series winner is settled on the official 5-match Test series outcome.',
      '2. If the series ends drawn (e.g. 2-2), "Drawn Series" selection is settled as the winner.',
      '3. Top series run-scorer and wicket-taker include all innings played across the official Ashes series.',
    ],
  },
  {
    id: 'the-hundred-mens',
    title: "The hundred men's",
    content: [
      '1. Settled on official 100-ball match results. Minimum 25 balls per team required in rain-affected fixtures.',
      '2. 100-ball innings run totals are verified from official ECB match scorecards.',
    ],
  },
  {
    id: 'the-hundred-womens',
    title: "The hundred women's",
    content: [
      '1. Governed by official ECB Hundred playing conditions.',
      '2. In rain-interrupted fixtures, Duckworth-Lewis-Stern target outcome dictates match winner settlement.',
    ],
  },
  {
    id: 'womens-premier-league',
    title: "Women's premier league (wpl)",
    content: [
      '1. Official BCCI tournament scorecard dictates all match and player fancy settlements.',
      '2. Opening partnership fancy requires both opening batters to face at least one legal delivery.',
    ],
  },
  {
    id: 'kabaddi',
    title: 'Kabaddi',
    content: [
      '1. Standard match duration is 40 minutes (two halves of 20 minutes each).',
      '2. Raid points, tackle points, and all-out bonuses are settled from official Pro Kabaddi League match records.',
      '3. Extra time in playoff knockout matches does not count toward regular 40-minute match odds.',
    ],
  },
  {
    id: 'horse-racing',
    title: 'Horse racing',
    content: [
      '1. Settled on official weigh-in and steward confirmation.',
      '2. Rule 4 deductions apply in the event of non-runners based on the odds at the time of withdrawal.',
      '3. Photo finish ties are settled in accordance with official dead heat rules.',
    ],
  },
  {
    id: 'binary',
    title: 'Binary',
    content: [
      '1. 60-second, 1-minute, and 5-minute binary options are settled on the exact timestamped market feed price.',
      '2. Strike price is locked at the precise second the trade is accepted by the server.',
      '3. If closing price equals strike price, original stake is refunded in full.',
    ],
  },
  {
    id: 'match',
    title: 'Match',
    content: [
      '1. Match bets require the minimum scheduled overs/innings to be completed for settlement.',
      '2. If a fixture is moved to a neutral venue, bets stand. If moved to the away team ground, bets are voided.',
      '3. Matches officially abandoned without a result are refunded within 24 hours.',
    ],
  },
  {
    id: 'khado',
    title: 'Khado',
    content: [
      '1. Traditional tournament rules apply as established by the organizing sports federation.',
      '2. Forfeits or walkovers result in market settlement in favor of the active competitor after referee confirmation.',
    ],
  },
  {
    id: 'election',
    title: 'Election',
    content: [
      '1. Prime Minister, Chief Minister, and Presidential markets settle upon official swearing-in ceremony or gazette notification.',
      '2. Exit polls or media predictions do not constitute official settlement criteria.',
    ],
  },
  {
    id: 'virtual-tennis',
    title: 'Virtual tennis',
    content: [
      '1. All points, games, sets, and matches are determined by a certified Random Number Generator (RNG).',
      '2. Broadcast visual latency does not alter the underlying server outcome.',
      '3. Winnings are calculated and credited automatically upon virtual match conclusion.',
    ],
  },
];

export default function GameRulesPage() {
  const [openIds, setOpenIds] = useState<string[]>(['deposit-wagering']);

  const toggleSection = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-3 p-2.5 lg:p-3">
      {/* Top Emerald Header */}
      <div className="flex items-center justify-between rounded-lg bg-[#117A53] px-4 py-3 text-white shadow-sm">
        <div className="flex items-center gap-2.5">
          <FileText className="h-5 w-5 text-[#FACC15]" />
          <div>
            <h1 className="text-base font-black uppercase tracking-wide">Game Rules</h1>
            <p className="text-[11px] text-emerald-100">
              Official exchange terms, wagering conditions, and market settlement rules ({ruleSections.length} Sections)
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-200">
          <HelpCircle className="h-4 w-4" />
          <span>Rules Version 2.4</span>
        </div>
      </div>

      {/* Accordion List (All 25 rules matched to Lotus365 Screenshots 1, 2 & 3) */}
      <div className="space-y-1.5">
        {ruleSections.map((sec) => {
          const isOpen = openIds.includes(sec.id);
          return (
            <div
              key={sec.id}
              className="overflow-hidden rounded-md border border-gray-300 shadow-sm"
            >
              {/* Accordion Title Header */}
              <button
                onClick={() => toggleSection(sec.id)}
                className="flex w-full items-center justify-between bg-[#133024] px-4 py-3 text-left transition hover:bg-[#1a3d2f]"
              >
                <span className="text-xs font-bold text-white capitalize tracking-wide">
                  {sec.title}
                </span>
                <ChevronDown
                  className={clsx(
                    'h-4 w-4 text-emerald-300 transition-transform duration-200',
                    isOpen && 'rotate-180'
                  )}
                />
              </button>

              {/* Accordion Body */}
              {isOpen && (
                <div className="border-t border-gray-200 bg-white p-4 text-xs leading-relaxed text-gray-800">
                  <div className="space-y-2">
                    {sec.content.map((line, idx) => (
                      <p
                        key={idx}
                        className={clsx(
                          'font-medium text-gray-700',
                          line.startsWith('e.g:') && 'text-gray-500 italic',
                          line.startsWith('Please refer') && 'text-[11px] text-gray-500'
                        )}
                      >
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
