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
import { casinoGames } from '@/data/casino';
import {
  PRIMARY_NAV_ITEMS,
  SITE_SKINS,
  formatMatchSlashDate,
  toExchangeSportPath,
} from '@/data/reddy66';
import { useSports } from '@/context/SportsContext';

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
  const { matches } = useSports();

  const [searchOpen, setSearchOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [balanceInfoOpen, setBalanceInfoOpen] = useState(false);
  const [skinMenuOpen, setSkinMenuOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState('EN');

  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (headerRef.current && !headerRef.current.contains(target)) {
        setSearchOpen(false);
        setUserDropdownOpen(false);
        setBalanceInfoOpen(false);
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
  }, [query, matches]);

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

  const renderUserMenu = (isMobile = false) => (
    <div className="absolute right-0 top-full z-[120] mt-1 w-52 border border-[#dee2e6] bg-white text-[#212529] shadow-xl">
      <div className="max-h-[420px] divide-y divide-[#dee2e6] overflow-y-auto">
        {isMobile && (
          <div className="grid grid-cols-2 gap-1 bg-[#f2f2f2] p-1.5">
            <Link
              href="/transactions/deposit"
              onClick={() => setUserDropdownOpen(false)}
              className="flex h-8 items-center justify-center bg-[#008000] text-[11px] font-bold uppercase text-white"
            >
              Deposit
            </Link>
            <Link
              href="/transactions/withdraw"
              onClick={() => setUserDropdownOpen(false)}
              className="flex h-8 items-center justify-center bg-[#FF0000] text-[11px] font-bold uppercase text-white"
            >
              Withdraw
            </Link>
            <Link
              href="/bonus_rewards"
              onClick={() => setUserDropdownOpen(false)}
              className="col-span-2 flex h-7 items-center justify-center bg-[#fab418] text-[11px] font-black uppercase text-[#0f2462]"
            >
              Check Bonuses
            </Link>
          </div>
        )}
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
          <label htmlFor={isMobile ? 'mob-lang-select' : 'desk-lang-select'}>Language</label>
          <select
            id={isMobile ? 'mob-lang-select' : 'desk-lang-select'}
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
  );

  const renderSkinMenu = () => (
    <div className="absolute right-0 top-full z-[120] mt-1 w-32 border border-[#dee2e6] bg-white text-[#212529] shadow-xl">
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
            skin.current ? 'cursor-not-allowed bg-[#0f2462] text-white' : 'hover:bg-[#f2f2f2]'
          )}
        >
          {skin.label}
        </button>
      ))}
    </div>
  );

  return (
    <header ref={headerRef} className="sticky top-0 z-50 bg-[#1a3da6] text-white shadow-sm">
      {/* Desktop Top Bar (min-width: 921px) */}
      <div className="web-view flex items-center justify-between gap-2 px-3 pt-[5px] pb-1.5">
        <BrandLogo compact />

        <div className="flex items-center gap-2">
          {/* Expandable Search ("All Events") */}
          <div className="relative flex items-center">
            {searchOpen ? (
              <div className="relative flex items-center">
                <input
                  id="navbar-search-desktop"
                  name="search"
                  type="text"
                  autoFocus
                  aria-label="Search all events"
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
              <div className="absolute right-0 top-full z-[120] mt-1 w-[310px] border border-[#dee2e6] bg-white text-[#212529] shadow-xl">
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
                              {m.teamB ? `${m.teamA} v ${m.teamB}` : m.teamA}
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
                          <span className="truncate text-xs font-bold text-[#212529]">{g.name}</span>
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
              <Link href="/rules" className="px-2 text-[14px] font-bold text-white hover:underline">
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

                <div className="relative flex items-center gap-1">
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
                    <div className="absolute right-0 top-full z-[120] mt-1.5 w-44 border border-[#dee2e6] bg-white p-2.5 text-[11px] font-sans text-[#212529] shadow-lg">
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

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setUserDropdownOpen((p) => !p);
                    setSkinMenuOpen(false);
                  }}
                  className="flex items-center gap-1 bg-[#0f2462] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-[#091744]"
                >
                  <span className="max-w-[100px] truncate">{user.username || user.name}</span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
                {userDropdownOpen && renderUserMenu(false)}
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setSkinMenuOpen((p) => !p);
                    setUserDropdownOpen(false);
                  }}
                  className="flex h-7 items-center justify-center rounded-full bg-white px-2 text-[9px] font-black whitespace-nowrap text-[#0f2462]"
                  aria-label="Site skin switcher"
                >
                  SK/IN
                </button>
                {skinMenuOpen && renderSkinMenu()}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Mobile Top Bar (max-width: 920px) */}
      <div className="mob-view px-2 py-1.5">
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex min-w-0 items-center gap-1.5">
            {!isLoggedIn && (
              <Link href="/" aria-label="Home" className="text-white">
                <Home className="h-5 w-5" />
              </Link>
            )}
            <BrandLogo compact />
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen((p) => !p)}
              className="p-1 text-white"
              aria-label="Search events"
            >
              <Search className="h-4 w-4" />
            </button>

            {!isLoggedIn ? (
              <>
                <Link href="/rules" className="px-1 text-xs font-bold text-white">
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
              </>
            ) : (
              <div className="flex items-center gap-1.5 text-right font-lato leading-tight">
                <div className="text-[10px]">
                  <p>
                    B: <strong>{bonusBalance.toFixed(0)}</strong> | Bal:{' '}
                    <strong>{balance.toFixed(2)}</strong>
                  </p>
                  <div className="flex items-center justify-end gap-1.5">
                    <Link href="/my-bets" className="underline">
                      Exp: <strong>{exposure.toFixed(2)}</strong>
                    </Link>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => {
                          setUserDropdownOpen((p) => !p);
                          setSkinMenuOpen(false);
                        }}
                        className="flex items-center gap-0.5 font-bold underline"
                        aria-label="Account menu"
                      >
                        <span className="max-w-[70px] truncate">{user.username || user.name}</span>
                        <ChevronDown className="h-3 w-3" />
                      </button>
                      {userDropdownOpen && renderUserMenu(true)}
                    </div>
                  </div>
                </div>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setSkinMenuOpen((p) => !p);
                      setUserDropdownOpen(false);
                    }}
                    className="flex h-6 items-center justify-center rounded-full bg-white px-1.5 text-[8px] font-black whitespace-nowrap text-[#0f2462]"
                    aria-label="Site skin switcher"
                  >
                    SK/IN
                  </button>
                  {skinMenuOpen && renderSkinMenu()}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Expandable Search Input */}
        {searchOpen && (
          <div className="relative mt-1.5">
            <input
              id="navbar-search-mobile"
              name="searchMobile"
              type="text"
              aria-label="Search all events"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="All Events"
              className="h-8 w-full bg-white px-2.5 text-xs text-[#212529] focus:outline-none"
            />
            {query.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-full z-[120] max-h-64 divide-y divide-[#dee2e6] overflow-y-auto border border-[#dee2e6] bg-white text-[#212529] shadow-lg">
                {searchResults.matches.length === 0 ? (
                  <p className="px-3 py-2 text-center text-xs text-gray-500">
                    No events found for &quot;{query}&quot;
                  </p>
                ) : (
                  searchResults.matches.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        router.push(`${toExchangeSportPath(m.sportId)}/${m.id}`);
                        setSearchOpen(false);
                      }}
                      className="block w-full px-3 py-2 text-left text-xs font-bold hover:bg-[#f2f2f2]"
                    >
                      {m.teamB ? `${m.teamA} v ${m.teamB}` : m.teamA}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Logged-In Scrolling Marquee Bar */}
      {isLoggedIn && (
        <div className="overflow-hidden border-t border-white/15 bg-[#1a3da6] py-0.5 text-[12px] font-medium text-white">
          <div className="marquee-track">
            WELCOME TO RUDRA777 EXCHANGE • FASTEST DEPOSIT &amp; WITHDRAWAL 24/7 • CRICKET FANTASY11, AVIATOR &amp; LIVE CASINO AVAILABLE NOW • PLAY RESPONSIBLY
          </div>
        </div>
      )}

      {/* Primary Horizontal Navigation Bar */}
      <nav
        aria-label="Primary Navigation"
        className="scrollbar-hide flex h-[46px] min-[921px]:h-[51.2px] items-center gap-4 overflow-x-auto border-t border-white/15 bg-[#1a3da6] px-3 text-[13px] min-[921px]:text-sm font-black uppercase text-white"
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
