'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, Home, Info, Search, X } from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '@/context/AuthContext';
import { useWallet } from '@/context/WalletContext';
import { useToast } from '@/context/ToastContext';
import { useSearch } from '@/context/SearchContext';
import { BrandLogo } from '@/components/BrandLogo';
import { SportIcon } from '@/components/SportIcon';
import { matches } from '@/data/matches';
import { casinoGames } from '@/data/casino';
import {
  PRIMARY_NAV_ITEMS,
  SITE_SKINS,
  formatMatchSlashDate,
  toExchangeSportPath,
} from '@/data/reddy66';

const USER_DROPDOWN_LINKS = [
  { label: 'Account Statement', href: '/account-statement' },
  { label: 'Profit Loss Report', href: '/profit-loss' },
  { label: 'Deposit Turnover', href: '/deposit-turnover' },
  { label: 'Promotions', href: '/promotions' },
  { label: 'Bet History', href: '/my-bets' },
  { label: 'My wallet', href: '/account' },
  { label: 'Affiliate Program', href: '/affiliate_program' },
  { label: 'Turnover Report', href: '/turnover_history' },
  { label: 'Bonus Statement', href: '/bonus-statement' },
  { label: 'My Transaction', href: '/transactions/my_transactions' },
  { label: 'Stake Settings', href: '/stake-settings' },
  { label: 'My Profile', href: '/my-profile' },
  { label: '2FA', href: '/my-profile?tab=2fa' },
  { label: 'Rules', href: '/rules' },
];

export function Navbar() {
  const pathname = usePathname() || '/';
  const router = useRouter();
  const { user, isLoggedIn, logout } = useAuth();
  const { balance, bonusBalance, exposure } = useWallet();
  const { showToast } = useToast();
  const { query, setQuery } = useSearch();

  const [searchOpen, setSearchOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [balanceInfoOpen, setBalanceInfoOpen] = useState(false);
  const [skinMenuOpen, setSkinMenuOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState('EN');

  const searchRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const balanceInfoRef = useRef<HTMLDivElement>(null);
  const skinRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) {
        setSearchOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setUserDropdownOpen(false);
      }
      if (balanceInfoRef.current && !balanceInfoRef.current.contains(target)) {
        setBalanceInfoOpen(false);
      }
      if (skinRef.current && !skinRef.current.contains(target)) {
        setSkinMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { matches: [], games: [] };
    return {
      matches: matches
        .filter(
          (m) =>
            m.teamA.toLowerCase().includes(q) ||
            m.teamB.toLowerCase().includes(q) ||
            m.league.toLowerCase().includes(q) ||
            m.sportId.toLowerCase().includes(q)
        )
        .slice(0, 8),
      games: casinoGames
        .filter(
          (g) =>
            g.name.toLowerCase().includes(q) ||
            (g.provider && g.provider.toLowerCase().includes(q))
        )
        .slice(0, 5),
    };
  }, [query]);

  const isNavActive = (item: (typeof PRIMARY_NAV_ITEMS)[number]) => {
    if (item.href === '/') return pathname === '/' && item.label === 'HOME';
    if (item.sportSlug) {
      return (
        pathname === item.href ||
        pathname === `/sports/${item.sportSlug}` ||
        pathname.startsWith(`${item.href}/`)
      );
    }
    return pathname === item.href && item.label !== 'PREDIX';
  };

  return (
    <header className="sticky top-0 z-50 bg-[#1a3da6] text-white shadow-sm">
      {/* Desktop Top Bar (min-width: 921px) */}
      <div className="web-view flex items-center justify-between gap-2 px-3 pt-[5px] pb-1.5">
        <BrandLogo compact />

        <div className="flex items-center gap-2">
          {/* Expandable Search ("All Events") */}
          <div ref={searchRef} className="relative flex items-center">
            {searchOpen ? (
              <div className="relative flex items-center">
                <input
                  type="text"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="All Events"
                  className="h-[30px] w-[220px] bg-white px-2.5 pr-7 text-xs font-medium text-[#212529] placeholder:text-gray-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setSearchOpen(false);
                  }}
                  className="absolute right-1.5 text-gray-500 hover:text-black"
                  aria-label="Close search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="flex h-8 w-8 items-center justify-center text-white hover:opacity-80"
                aria-label="Search events"
              >
                <Search className="h-4 w-4 stroke-[2.5]" />
              </button>
            )}

            {searchOpen && query.trim().length > 0 && (
              <div className="absolute right-0 top-full z-[100] mt-1 w-[310px] border border-[#dee2e6] bg-white text-[#212529] shadow-xl">
                <div className="max-h-[300px] divide-y divide-[#dee2e6] overflow-y-auto">
                  {searchResults.matches.length === 0 && searchResults.games.length === 0 ? (
                    <p className="px-3 py-3 text-center text-xs text-gray-500">
                      No events found for &quot;{query}&quot;
                    </p>
                  ) : (
                    <>
                      {searchResults.matches.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            router.push(`${toExchangeSportPath(m.sportId)}/${m.id}`);
                            setSearchOpen(false);
                          }}
                          className="flex w-full items-start gap-2 px-3 py-2 text-left hover:bg-[#f2f2f2]"
                        >
                          <SportIcon sport={m.sportId} className="mt-0.5 h-3.5 w-3.5" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between text-[10px] font-bold uppercase text-[#1a3da6]">
                              <span>{m.sportId.replace('-', ' ')}</span>
                              <span className="text-[#8b0000]">
                                {formatMatchSlashDate(m.startTime)}
                              </span>
                            </div>
                            <p className="truncate text-xs font-bold text-[#212529]">
                              {m.teamA} v {m.teamB}
                            </p>
                          </div>
                        </button>
                      ))}
                      {searchResults.games.map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => {
                            router.push(`/casino?search=${encodeURIComponent(g.name)}`);
                            setSearchOpen(false);
                          }}
                          className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-[#f2f2f2]"
                        >
                          <span className="truncate text-xs font-bold text-[#212529]">
                            {g.name}
                          </span>
                          <span className="text-[10px] font-bold uppercase text-[#0f2462]">
                            {g.provider}
                          </span>
                        </button>
                      ))}
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {!isLoggedIn ? (
            <>
              <Link
                href="/rules"
                className="px-2 text-[14px] font-bold text-white hover:underline"
              >
                Rules
              </Link>
              <Link
                href="/register"
                className="flex h-8 items-center justify-center bg-[#0f2462] px-4 text-[15px] font-bold text-white transition hover:bg-[#091744]"
              >
                Sign Up
              </Link>
              <Link
                href="/login"
                className="flex h-8 items-center justify-center bg-white px-4 text-[15px] font-bold text-black transition hover:bg-gray-100"
              >
                Login
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/transactions/deposit"
                className="flex h-[36px] items-center justify-center border border-white bg-[#008000] px-3 text-xs font-bold text-white transition hover:bg-green-700"
              >
                Deposit
              </Link>
              <Link
                href="/transactions/withdraw"
                className="flex h-[36px] items-center justify-center border border-white bg-[#FF0000] px-3 text-xs font-bold text-white transition hover:bg-red-700"
              >
                Withdraw
              </Link>
              <Link
                href="/bonus_rewards"
                className="blink_bonus flex h-[36px] items-center justify-center border border-white/70 px-3 text-xs font-bold"
              >
                Check Bonuses
              </Link>

              <Link href="/rules" className="px-1.5 text-xs font-bold text-white hover:underline">
                Rules
              </Link>

              <div className="flex items-center gap-2.5 text-xs font-lato">
                <span>
                  Bonus: <strong className="font-bold">{bonusBalance.toFixed(2)}</strong>
                </span>

                <div ref={balanceInfoRef} className="relative flex items-center gap-1">
                  <span>
                    Balance:{' '}
                    <strong className="font-bold">
                      {balance.toLocaleString('en-IN', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setBalanceInfoOpen((p) => !p)}
                    className="text-white/90 hover:text-white"
                    aria-label="Balance breakdown"
                  >
                    <Info className="h-3.5 w-3.5" />
                  </button>
                  {balanceInfoOpen && (
                    <div className="absolute right-0 top-full z-[90] mt-1.5 w-44 border border-[#dee2e6] bg-white p-2.5 text-[11px] text-[#212529] shadow-lg font-sans">
                      <p className="flex justify-between">
                        <span>Cashable:</span>
                        <strong>{balance.toFixed(2)}</strong>
                      </p>
                      <p className="mt-1 flex justify-between">
                        <span>Non-cashable:</span>
                        <strong>{bonusBalance.toFixed(2)}</strong>
                      </p>
                    </div>
                  )}
                </div>

                <Link href="/my-bets" className="underline hover:text-yellow-300">
                  Exp: <strong>{exposure.toFixed(2)}</strong>
                </Link>
              </div>

              {/* Username Dropdown (16 menu items matching reference) */}
              <div ref={userMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen((p) => !p)}
                  className="flex items-center gap-1 bg-[#0f2462] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-[#091744]"
                >
                  <span className="max-w-[100px] truncate">{user.username || user.name}</span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
                {userDropdownOpen && (
                  <div className="absolute right-0 top-full z-[100] mt-1 w-48 border border-[#dee2e6] bg-white text-[#212529] shadow-xl">
                    <div className="max-h-[420px] divide-y divide-[#dee2e6] overflow-y-auto">
                      {USER_DROPDOWN_LINKS.map((item) => (
                        <Link
                          key={item.label}
                          href={item.href}
                          onClick={() => setUserDropdownOpen(false)}
                          className="block px-3 py-2 text-xs font-bold text-[#212529] hover:bg-[#f2f2f2]"
                        >
                          {item.label}
                        </Link>
                      ))}
                      <div className="flex items-center justify-between px-3 py-2 text-xs font-bold">
                        <span>Language</span>
                        <select
                          value={selectedLang}
                          onChange={(e) => {
                            setSelectedLang(e.target.value);
                            showToast(`Language changed to ${e.target.value}`, 'success');
                          }}
                          className="border border-[#8f8f8f] bg-white px-1.5 py-0.5 text-[11px]"
                        >
                          <option value="EN">EN</option>
                          <option value="HI">HI</option>
                          <option value="TE">TE</option>
                        </select>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setUserDropdownOpen(false);
                          logout();
                          showToast('Logged out successfully', 'success');
                        }}
                        className="block w-full px-3 py-2 text-left text-xs font-bold text-[#FF0000] hover:bg-red-50"
                      >
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* SK/IN Switcher */}
              <div ref={skinRef} className="relative">
                <button
                  type="button"
                  onClick={() => setSkinMenuOpen((p) => !p)}
                  className="flex h-7 w-7 flex-col items-center justify-center rounded-full bg-white text-[8px] font-black leading-[8px] text-[#0f2462]"
                  aria-label="Site skin switcher"
                >
                  <span>SK</span>
                  <span>IN</span>
                </button>
                {skinMenuOpen && (
                  <div className="absolute right-0 top-full z-[100] mt-1 w-32 border border-[#dee2e6] bg-white text-[#212529] shadow-xl">
                    {SITE_SKINS.map((skin) => (
                      <button
                        key={skin.id}
                        type="button"
                        disabled={skin.current}
                        onClick={() => {
                          setSkinMenuOpen(false);
                          showToast(`Switched preview skin: ${skin.label}`, 'success');
                        }}
                        className={clsx(
                          'block w-full border-b border-[#dee2e6] px-3 py-1.5 text-left text-xs font-bold',
                          skin.current
                            ? 'cursor-not-allowed bg-[#0f2462] text-white'
                            : 'hover:bg-[#f2f2f2]'
                        )}
                      >
                        {skin.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Mobile Top Bar (max-width: 920px) */}
      <div className="mob-view px-2 py-1.5">
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5 min-w-0">
            {!isLoggedIn && (
              <Link href="/" aria-label="Home" className="text-white">
                <Home className="h-5 w-5" />
              </Link>
            )}
            <BrandLogo compact />
          </div>

          {!isLoggedIn ? (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen((p) => !p)}
                className="p-1 text-white"
                aria-label="Search"
              >
                <Search className="h-4 w-4" />
              </button>
              <Link href="/rules" className="text-xs font-bold text-white px-1">
                Rules
              </Link>
              <Link
                href="/register"
                className="flex h-[30px] items-center bg-[#0f2462] px-2.5 text-xs font-bold text-white"
              >
                Sign Up
              </Link>
              <Link
                href="/login"
                className="flex h-[30px] items-center bg-white px-2.5 text-xs font-bold text-black"
              >
                Login
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-right font-lato leading-tight">
              <div className="text-[10px]">
                <p>
                  B: <strong>{bonusBalance.toFixed(0)}</strong> | Bal:{' '}
                  <strong>{balance.toFixed(2)}</strong>
                </p>
                <div className="flex items-center justify-end gap-1.5">
                  <Link href="/my-bets" className="underline">
                    Exp: <strong>{exposure.toFixed(2)}</strong>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setUserDropdownOpen((p) => !p)}
                    className="flex items-center gap-0.5 font-bold underline"
                  >
                    <span className="max-w-[70px] truncate">{user.username || user.name}</span>
                    <ChevronDown className="h-3 w-3" />
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSkinMenuOpen((p) => !p)}
                className="flex h-6 w-6 flex-col items-center justify-center rounded-full bg-white text-[7px] font-black leading-[7px] text-[#0f2462]"
              >
                <span>SK</span>
                <span>IN</span>
              </button>
            </div>
          )}
        </div>

        {/* Mobile Expandable Search Input */}
        {searchOpen && (
          <div className="relative mt-1.5">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="All Events"
              className="h-8 w-full bg-white px-2.5 text-xs text-[#212529] focus:outline-none"
            />
            {query.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-full z-[100] max-h-64 divide-y divide-[#dee2e6] overflow-y-auto border border-[#dee2e6] bg-white text-[#212529] shadow-lg">
                {searchResults.matches.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      router.push(`${toExchangeSportPath(m.sportId)}/${m.id}`);
                      setSearchOpen(false);
                    }}
                    className="block w-full px-3 py-2 text-left text-xs font-bold hover:bg-[#f2f2f2]"
                  >
                    {m.teamA} v {m.teamB}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Logged-In Scrolling Marquee Bar */}
      {isLoggedIn && (
        <div className="overflow-hidden border-t border-white/15 bg-[#1a3da6] py-0.5 text-[13px] font-medium text-white">
          <div className="marquee-track">
            WELCOME TO REDDY66 EXCHANGE • FASTEST DEPOSIT &amp; WITHDRAWAL 24/7 • CRICKET FANTASY11, AVIATOR &amp; LIVE CASINO AVAILABLE NOW • PLAY RESPONSIBLY
          </div>
        </div>
      )}

      {/* Primary Horizontal Navigation Bar (26 Links) */}
      <nav
        aria-label="Primary Navigation"
        className="custom-scrollbar flex h-[46px] min-[921px]:h-[51.2px] items-center gap-4 overflow-x-auto border-t border-white/15 bg-[#1a3da6] px-3 text-[13px] min-[921px]:text-sm font-black uppercase text-white"
      >
        {PRIMARY_NAV_ITEMS.map((item) => {
          const active = isNavActive(item);
          const targetHref =
            item.requiresAuth && !isLoggedIn
              ? `/login?redirect=${encodeURIComponent(item.href)}`
              : item.href;

          return (
            <Link
              key={item.label}
              href={targetHref}
              className={clsx(
                'relative flex shrink-0 items-center whitespace-nowrap py-1.5 transition hover:text-yellow-300',
                active && 'border-b-2 border-white'
              )}
            >
              <span>{item.label}</span>
              {item.isNew && (
                <span className="-mt-3 ml-1 inline-flex h-[14px] animate-pulse items-center bg-white px-1 text-[10px] font-black leading-none text-[#ef4444]">
                  NEW
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
