'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Banknote, Bell, ChevronDown, ChevronLeft, ChevronRight, Download, Eye, EyeOff, Landmark,
  LogIn, Menu, MessageCircle, Search, Settings, Share2, UserPlus, X,
} from 'lucide-react';
import clsx from 'clsx';
import { useBetSlip } from '@/context/BetSlipContext';
import { useAuth } from '@/context/AuthContext';
import { useWallet } from '@/context/WalletContext';
import { useToast } from '@/context/ToastContext';
import { useNotifications } from '@/context/NotificationContext';
import { useSearch } from '@/context/SearchContext';
import { BrandLogo } from '@/components/BrandLogo';
import { AccountDrawer } from '@/components/AccountDrawer';
import { matches } from '@/data/matches';
import { casinoGames } from '@/data/casino';

function getSportIcon(sportId: string) {
  switch (sportId) {
    case 'cricket':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none">
          <circle cx="12" cy="12" r="9.5" fill="#DC2626" />
          <path d="M4.5 7.5c4.5 4 10.5 10 15 11" stroke="#FFFFFF" strokeWidth="1.6" strokeDasharray="2 1.5" />
        </svg>
      );
    case 'football':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none">
          <circle cx="12" cy="12" r="9.5" fill="#FFFFFF" stroke="#1F2937" strokeWidth="1.2" />
          <polygon points="12,7 15,9.5 14,13.5 10,13.5 9,9.5" fill="#1F2937" />
        </svg>
      );
    case 'tennis':
    case 'table-tennis':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none">
          <circle cx="12" cy="12" r="9.5" fill="#84CC16" />
          <path d="M4.5 7.5C7.5 9 9.5 12 9.5 16.5" stroke="#FFFFFF" strokeWidth="1.6" />
          <path d="M19.5 16.5C16.5 15 14.5 12 14.5 7.5" stroke="#FFFFFF" strokeWidth="1.6" />
        </svg>
      );
    case 'horse-racing':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="#8B4513">
          <path d="M20 7c-.5-1.5-2-2-3-2l-2-2c-.5-.5-1.5-.5-2 0l-1.5 2c-.5.5-1 1-1.5 1.5L8 7c-1.5 0-2.5 1-2.5 2.5 0 .5.2 1 .5 1.5L4 13c-.5.5-.5 1.5 0 2l1.5 1.5L7 16l3 4c.5.5 1.5.5 2 0l1-1 3.5 1c.5 0 1-.2 1.5-.5L20 17v-4c0-.5-.2-1-.5-1.5L20 9V7z" />
        </svg>
      );
    case 'greyhound-racing':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="#0E7490">
          <path d="M3 14c2-1 4-1.5 6-1 1.5.4 3 1.2 4.5 1.2s3-.8 4.5-2.2l2-2c.5-.5 1.2-.8 2-.8h1v2c-.5.2-1 .5-1.5.9l-2 2c-1.5 1.5-3.2 2.5-5.2 2.5-2 0-3.8-.8-5.3-1.6L5 16l-2 1v-3z" />
          <circle cx="20.5" cy="8.5" r="1.5" fill="#0E7490" />
        </svg>
      );
    case 'basketball':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none">
          <circle cx="12" cy="12" r="9" fill="#EA580C" />
          <line x1="3" y1="12" x2="21" y2="12" stroke="#1F2937" strokeWidth="1.2" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none">
          <circle cx="12" cy="12" r="9.5" fill="#DC2626" />
        </svg>
      );
  }
}

const pillNavItems = [
  { label: 'HOME', href: '/' },
  { label: 'CRICKET', href: '/sports/cricket' },
  { label: 'SPORTSBOOK', href: '/in-play' },
  { label: 'CASINO', href: '/casino' },
  { label: 'TENNIS', href: '/sports/tennis' },
  { label: 'COCK FIGHT', href: '/casino' },
  { label: 'FOOTBALL', href: '/sports/football' },
  { label: 'HORSE RACING', href: '/sports/horse-racing' },
  { label: 'GREYHOUND', href: '/sports/greyhound-racing' },
  { label: 'BASKETBALL', href: '/sports/basketball' },
  { label: 'BASEBALL', href: '/sports/baseball' },
  { label: 'POLITICS', href: '/sports/politics' },
  { label: 'BINARY', href: '/sports/binary' },
  { label: 'KABADDI', href: '/sports/kabaddi' },
  { label: 'OTHER', href: '/sports/other' },
  { label: 'PROMOTIONS', href: '/promotions' },
  { label: 'GAME RULES', href: '/game-rules' },
  { label: 'PREDIX', href: '/sports/binary', isNew: true },
  { label: 'MULTI MARKETS', href: '/my-bets' },
];

export function Navbar({ onOpenBetSlip }: { onOpenBetSlip?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { selections } = useBetSlip();
  const { user, isLoggedIn, login, signup, logout } = useAuth();
  const { balance, exposure } = useWallet();
  const { showToast } = useToast();
  const {
    notifications,
    unreadCount,
    isOpen: notificationsOpen,
    toggleNotifications,
    closeNotifications,
  } = useNotifications();
  const { query, setQuery } = useSearch();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [signupOpen, setSignupOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [otpChannel, setOtpChannel] = useState<'whatsapp' | 'sms'>('whatsapp');
  const [modalLoginMethod, setModalLoginMethod] = useState<'Username' | 'Phone Number'>('Phone Number');
  const [modalUserId, setModalUserId] = useState('');
  const [modalPassword, setModalPassword] = useState('');
  const [signupShowPassword, setSignupShowPassword] = useState(false);
  const [signupShowConfirmPassword, setSignupShowConfirmPassword] = useState(false);
  const [signupPhone, setSignupPhone] = useState('');
  const [signupOtp, setSignupOtp] = useState('');
  const [signupUsername, setSignupUsername] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');
  const [signupCampaignCode, setSignupCampaignCode] = useState('');
  const [currentTime, setCurrentTime] = useState({
    dateStr: 'Nov 27th, 2026 (GMT +05:30)',
    timeStr: '11:15:20',
  });

  // Search filter and focus state
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchFilter, setSearchFilter] = useState<'all' | 'matches' | 'games'>('all');
  const searchDropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        searchDropdownRef.current &&
        !searchDropdownRef.current.contains(target) &&
        searchInputRef.current &&
        !searchInputRef.current.contains(target)
      ) {
        setSearchFocused(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setUserMenuOpen(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(target)) {
        closeNotifications();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [closeNotifications]);

  // Filter matches and casino games based on query
  const filteredResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { matches: [], games: [], total: 0 };

    const matchedMatches = matches.filter(
      (m) =>
        m.teamA.toLowerCase().includes(q) ||
        m.teamB.toLowerCase().includes(q) ||
        m.league.toLowerCase().includes(q) ||
        m.sportId.toLowerCase().includes(q) ||
        `${m.teamA} vs ${m.teamB}`.toLowerCase().includes(q) ||
        `${m.teamA} vs. ${m.teamB}`.toLowerCase().includes(q) ||
        `${m.teamA} v ${m.teamB}`.toLowerCase().includes(q)
    );

    const matchedGames = casinoGames.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        (g.provider && g.provider.toLowerCase().includes(q)) ||
        g.category.toLowerCase().includes(q)
    );

    return {
      matches: matchedMatches,
      games: matchedGames,
      total: matchedMatches.length + matchedGames.length,
    };
  }, [query]);

  // Real-time ticking clock with accurate timezone offset
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const day = now.getDate();
      const suffix =
        day % 10 === 1 && day !== 11
          ? 'st'
          : day % 10 === 2 && day !== 12
          ? 'nd'
          : day % 10 === 3 && day !== 13
          ? 'rd'
          : 'th';
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const month = monthNames[now.getMonth()];
      const year = now.getFullYear();

      const offsetMinutes = -now.getTimezoneOffset();
      const sign = offsetMinutes >= 0 ? '+' : '-';
      const absHours = String(Math.floor(Math.abs(offsetMinutes) / 60)).padStart(2, '0');
      const absMins = String(Math.abs(offsetMinutes) % 60).padStart(2, '0');
      const tzStr = `(GMT ${sign}${absHours}:${absMins})`;

      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');

      setCurrentTime({
        dateStr: `${month} ${day}${suffix}, ${year} ${tzStr}`,
        timeStr: `${hours}:${minutes}:${seconds}`,
      });
    };

    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-50 bg-[#1E8067] shadow-sm">
        {/* Top emerald bar - exact Lotus365 dimensions (h-[70px], full window width) */}
        <div className="flex h-[70px] w-full items-center justify-between gap-3 px-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-1.5 text-white hover:bg-white/10 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-6 w-6" />
            </button>

            <BrandLogo compact className="h-[38px] w-auto" />
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2 xl:gap-2.5">
            {/* Search pill with live interactive dropdown & filters */}
            <div className={clsx('relative hidden md:block', isLoggedIn ? 'w-[180px] lg:w-[200px] xl:w-[225px]' : 'w-[230px] md:w-[260px]')}>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (!searchFocused) setSearchFocused(true);
                }}
                onFocus={() => setSearchFocused(true)}
                placeholder="Search Events (At least 3 letters)..."
                className="h-[34px] w-full rounded-full bg-white pl-9 pr-7 text-[11px] text-gray-800 placeholder:text-gray-400 focus:outline-none shadow-sm"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-gray-400 hover:text-gray-600"
                  aria-label="Clear search"
                >
                  <X className="h-3 w-3" />
                </button>
              )}

              {/* Floating search results dropdown - 100% Lotus365 style & structure */}
              {searchFocused && query.trim().length > 0 && (
                <div
                  ref={searchDropdownRef}
                  className="absolute left-0 top-full mt-1.5 w-[310px] sm:w-[340px] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xl z-[100]"
                >
                  {/* Top Filter Selection: All, Matches, Casino Games */}
                  <div className="flex items-center gap-1.5 border-b border-gray-100 bg-gray-50/90 px-3 py-1.5 text-[11px] font-bold text-gray-600">
                    <span className="text-[10px] uppercase tracking-wider text-gray-400 mr-1">Filter:</span>
                    <button
                      type="button"
                      onClick={() => setSearchFilter('all')}
                      className={clsx(
                        'rounded-full px-2 py-0.5 transition',
                        searchFilter === 'all'
                          ? 'bg-[#1E8067] text-white shadow-xs'
                          : 'bg-white text-gray-600 hover:bg-gray-200/80 border border-gray-200'
                      )}
                    >
                      All ({filteredResults.total})
                    </button>
                    <button
                      type="button"
                      onClick={() => setSearchFilter('matches')}
                      className={clsx(
                        'rounded-full px-2 py-0.5 transition',
                        searchFilter === 'matches'
                          ? 'bg-[#1E8067] text-white shadow-xs'
                          : 'bg-white text-gray-600 hover:bg-gray-200/80 border border-gray-200'
                      )}
                    >
                      Matches ({filteredResults.matches.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setSearchFilter('games')}
                      className={clsx(
                        'rounded-full px-2 py-0.5 transition',
                        searchFilter === 'games'
                          ? 'bg-[#1E8067] text-white shadow-xs'
                          : 'bg-white text-gray-600 hover:bg-gray-200/80 border border-gray-200'
                      )}
                    >
                      Games ({filteredResults.games.length})
                    </button>
                  </div>

                  {/* Top Indicator Arrow matching Lotus365 screenshot */}
                  <div className="flex h-3.5 w-full items-center justify-center bg-gray-50/50 text-[8px] text-gray-400">
                    ▲
                  </div>

                  {/* Results list */}
                  <div className="max-h-[300px] overflow-y-auto divide-y divide-gray-100 scrollbar-thin">
                    {filteredResults.total === 0 ? (
                      <div className="px-4 py-4 text-center text-xs text-gray-500">
                        No events found matching "{query}"
                      </div>
                    ) : (
                      <>
                        {/* Sports Matches */}
                        {(searchFilter === 'all' || searchFilter === 'matches') &&
                          filteredResults.matches.map((m) => (
                            <div
                              key={m.id}
                              onClick={() => {
                                router.push(`/match/${m.id}`);
                                setSearchFocused(false);
                              }}
                              className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-gray-800 transition hover:bg-gray-100 cursor-pointer"
                            >
                              {getSportIcon(m.sportId)}
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-gray-800">
                                  {m.teamA} vs. {m.teamB}
                                </p>
                                <p className="text-[10px] font-normal text-gray-400 truncate">
                                  {m.league} {m.isLive ? '• LIVE' : ''}
                                </p>
                              </div>
                            </div>
                          ))}

                        {/* Casino / Slot Games */}
                        {(searchFilter === 'all' || searchFilter === 'games') &&
                          filteredResults.games.map((g) => (
                            <div
                              key={g.id}
                              onClick={() => {
                                router.push('/casino');
                                setSearchFocused(false);
                              }}
                              className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-gray-800 transition hover:bg-gray-100 cursor-pointer"
                            >
                              <span className="flex h-4 w-4 items-center justify-center text-sm">
                                {g.emoji || '🎰'}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-gray-800">{g.name}</p>
                                <p className="text-[10px] font-normal text-gray-400 truncate">
                                  {g.provider || 'Casino'} • {g.category.toUpperCase()}
                                </p>
                              </div>
                            </div>
                          ))}
                      </>
                    )}
                  </div>

                  {/* Bottom Indicator Arrow matching Lotus365 screenshot */}
                  <div className="flex h-3.5 w-full items-center justify-center bg-gray-50/50 text-[8px] text-gray-400 border-t border-gray-100">
                    ▼
                  </div>
                </div>
              )}
            </div>

            {/* Logged Out: Live Date/Time + Log In + Sign Up */}
            {!isLoggedIn ? (
              <>
                <div className="hidden text-right text-white xl:block shrink-0">
                  <p className="text-[10px] leading-tight text-emerald-100/90">{currentTime.dateStr}</p>
                  <p className="text-xs font-bold leading-tight">{currentTime.timeStr}</p>
                </div>
                <button
                  onClick={() => setLoginOpen(true)}
                  className="flex h-[34px] items-center gap-1.5 rounded-full bg-[#FACC15] px-4 text-xs font-bold text-gray-900 shadow-sm transition hover:bg-[#EAB308]"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>Log In</span>
                </button>
                <button
                  onClick={() => setSignupOpen(true)}
                  className="hidden h-[34px] items-center gap-1.5 rounded-full bg-white px-4 text-xs font-bold text-gray-900 shadow-sm transition hover:bg-gray-100 sm:flex"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Sign Up</span>
                </button>
              </>
            ) : (
              /* Logged In: Exact Lotus365 Account Header UI */
              <>
                {/* Login as + Live Date/Time */}
                <div className="hidden text-left text-white xl:block shrink-0 leading-tight">
                  <p className="text-[11px] text-white/90">
                    Login as <span className="font-bold text-white">{user.username || user.name}</span>
                  </p>
                  <p className="text-[10px] text-emerald-100/90">{currentTime.dateStr}</p>
                  <p className="text-[11px] font-bold text-white">{currentTime.timeStr}</p>
                </div>

                {/* Available Balance & Exposure */}
                <div className="hidden text-left text-white sm:block shrink-0 leading-snug">
                  <p className="text-[11px] text-white/95">
                    Available Balance:{' '}
                    <span className="font-bold text-white">
                      ₹ {balance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </p>
                  <p className="text-[11px] text-white/95">
                    Exposure:{' '}
                    <span className="font-bold text-white">
                      ₹ {exposure.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </p>
                </div>

                {/* Check Bonuses (Blue button) */}
                <Link
                  href="/bonus_rewards"
                  className="hidden h-[38px] items-center justify-center rounded-md bg-[#1D4ED8] px-3 text-[11px] font-bold text-white shadow-sm transition hover:bg-[#1E40AF] md:flex shrink-0 whitespace-nowrap"
                >
                  Check Bonuses
                </Link>

                {/* Deposit (Green stacked icon + text button) */}
                <Link
                  href="/transactions/deposit"
                  className="hidden h-[38px] flex-col items-center justify-center rounded-md bg-[#22C55E] px-2.5 text-white shadow-sm transition hover:bg-[#16A34A] sm:flex shrink-0"
                >
                  <Landmark className="h-3.5 w-3.5" />
                  <span className="mt-0.5 text-[10px] font-bold leading-none">Deposit</span>
                </Link>

                {/* Withdraw (Red stacked icon + text button) */}
                <Link
                  href="/transactions/withdraw"
                  className="hidden h-[38px] flex-col items-center justify-center rounded-md bg-[#DC2626] px-2.5 text-white shadow-sm transition hover:bg-[#B91C1C] sm:flex shrink-0"
                >
                  <Banknote className="h-3.5 w-3.5" />
                  <span className="mt-0.5 text-[10px] font-bold leading-none">Withdraw</span>
                </Link>

                {/* Notification Bell with Badge & Dropdown Popover */}
                <div ref={notificationRef} className="relative shrink-0">
                  <button
                    type="button"
                    onClick={toggleNotifications}
                    className="relative flex h-8 w-8 items-center justify-center rounded-full text-white transition hover:bg-white/10"
                    aria-label="Notifications"
                    aria-expanded={notificationsOpen}
                  >
                    <Bell className="h-4.5 w-4.5 fill-white text-white" />
                    {(unreadCount > 0 || notifications.length > 0) && (
                      <span className="absolute right-0.5 top-0.5 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-white px-1 text-[9px] font-extrabold text-gray-900 shadow">
                        {unreadCount > 0 ? unreadCount : notifications.length}
                      </span>
                    )}
                  </button>

                  {notificationsOpen && (
                    <div
                      role="dialog"
                      aria-label="Notifications"
                      className="fixed right-3 top-[58px] z-[90] w-[calc(100vw-24px)] max-w-[330px] rounded-xl border border-gray-100 bg-white p-4 shadow-2xl sm:absolute sm:right-[-92px] sm:top-[calc(100%+10px)] sm:w-[325px]"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-[15px] font-bold tracking-tight text-[#2E7560]">
                          Notifications
                        </h3>
                        <button
                          type="button"
                          onClick={closeNotifications}
                          className="grid h-6 w-6 place-items-center rounded-full bg-black text-white transition hover:bg-gray-800"
                          aria-label="Close notifications"
                        >
                          <X className="h-3.5 w-3.5 stroke-[2.5]" />
                        </button>
                      </div>

                      <div className="mt-3 max-h-[260px] space-y-2.5 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <p className="text-xs text-gray-500">No notifications at the moment.</p>
                        ) : (
                          notifications.map((item) => (
                            <p
                              key={item.id}
                              className="text-[11px] font-medium uppercase leading-[1.48] tracking-tight text-gray-900"
                            >
                              {item.message}
                            </p>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Yellow Account Pill with Gear Icon opening Right-Side Account Drawer */}
                <button
                  type="button"
                  onClick={() => setUserMenuOpen(true)}
                  className="flex h-[34px] shrink-0 items-center gap-1.5 rounded-full bg-[#FACC15] px-3.5 text-xs font-bold text-gray-900 shadow-sm transition hover:bg-[#EAB308]"
                  aria-label="Account menu"
                >
                  <Settings className="h-3.5 w-3.5 text-gray-900" />
                  <span>Account</span>
                </button>

                {/* Circular SKIN badge */}
                <button
                  type="button"
                  onClick={() => showToast('Skin / Theme selector (demo)', 'success')}
                  className="hidden h-8 w-8 shrink-0 flex-col items-center justify-center rounded-full bg-white text-[8px] font-black leading-[9px] text-gray-800 shadow-sm transition hover:bg-gray-100 sm:flex"
                  aria-label="Skin"
                >
                  <span>SK</span>
                  <span>IN</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* White pill sub-nav - compact height matching Lotus365 */}
        <div className="border-b border-gray-200 bg-white">
          <nav className="scrollbar-hide flex h-[36px] w-full items-center gap-1.5 overflow-x-auto px-3.5 sm:px-6">
            {pillNavItems.map((item) => {
              const itemHref = item.label === 'PROMOTIONS' && !isLoggedIn ? '/login?redirect=/promotions' : item.href;
              const active =
                item.href === '/'
                  ? pathname === '/' && item.label === 'HOME'
                  : pathname === item.href && item.label !== 'COCK FIGHT' && item.label !== 'BINARY' && item.label !== 'PREDIX';
              return (
                <Link
                  key={item.label}
                  href={itemHref}
                  className={clsx(
                    'relative shrink-0 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wide transition-colors',
                    active
                      ? 'border-[#CD5E27] bg-orange-50/40 text-[#CD5E27]'
                      : 'border-gray-200 bg-white text-gray-500 hover:border-[#1E8067] hover:text-[#1E8067]'
                  )}
                >
                  {item.label}
                  {item.isNew && (
                    <span className="absolute -right-1 -top-1.5 rounded bg-[#DC2626] px-1 text-[7.5px] font-extrabold text-white">
                      NEW
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="absolute inset-0 bg-black/45" onClick={() => setMobileMenuOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 overflow-y-auto bg-white p-4 shadow-2xl">
            <div className="-mx-4 -mt-4 flex items-center justify-between bg-[#1E8067] p-4">
              <BrandLogo compact className="w-32" />
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="rounded p-1 text-white"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Mobile Auth Status / Buttons */}
            <div className="mt-3">
              {!isLoggedIn ? (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setLoginOpen(true);
                    }}
                    className="flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#FACC15] text-xs font-bold text-gray-900 shadow-sm"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    <span>Log In</span>
                  </button>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setSignupOpen(true);
                    }}
                    className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-white text-xs font-bold text-gray-800 shadow-sm"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    <span>Sign Up</span>
                  </button>
                </div>
              ) : (
                <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="grid h-8 w-8 place-items-center rounded-full bg-[#1E8067] text-xs font-bold text-white">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-gray-900 truncate max-w-[120px]">{user.name}</p>
                        <p className="text-[10px] text-gray-500">Bal: ₹{balance.toLocaleString('en-IN')}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        logout();
                        showToast('Logged out successfully', 'success');
                      }}
                      className="rounded border border-red-200 bg-white px-2 py-1 text-[11px] font-bold text-red-600 hover:bg-red-50"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="relative mt-4">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Events..."
                className="h-9 w-full rounded-lg border border-gray-200 bg-gray-50 pl-9 pr-3 text-xs text-gray-800 focus:border-[#1E8067] focus:outline-none"
              />
            </div>
            {query.trim().length > 0 && (
              <div className="mt-2 max-h-48 overflow-y-auto divide-y divide-gray-100 rounded-lg border border-gray-200 bg-white">
                {filteredResults.matches.slice(0, 5).map((m) => (
                  <div
                    key={m.id}
                    onClick={() => {
                      router.push(`/match/${m.id}`);
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center gap-2 p-2 text-xs font-semibold text-gray-800 hover:bg-gray-50 cursor-pointer"
                  >
                    {getSportIcon(m.sportId)}
                    <span className="truncate">{m.teamA} vs. {m.teamB}</span>
                  </div>
                ))}
              </div>
            )}
            <nav className="mt-4 divide-y divide-gray-100">
              {pillNavItems.map((item) => {
                const itemHref = item.label === 'PROMOTIONS' && !isLoggedIn ? '/login?redirect=/promotions' : item.href;
                return (
                  <Link
                    key={item.label}
                    href={itemHref}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between py-2.5 text-xs font-bold text-gray-700 hover:text-[#117A53]"
                  >
                    <span>{item.label}</span>
                    {item.isNew && (
                      <span className="rounded bg-[#DC2626] px-1 text-[8px] font-extrabold text-white">
                        NEW
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-4 border-t border-gray-200 pt-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                FOLLOW US
              </p>
              <button
                onClick={() => showToast('Opening official WhatsApp channel (demo)', 'success')}
                className="mt-2 flex w-full items-center justify-between rounded-lg bg-[#117A53] p-2 text-white shadow-sm transition hover:bg-[#0D6343]"
              >
                <span className="flex items-center gap-2">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#25D366] shadow">
                    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white" xmlns="http://www.w3.org/2000/svg">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                    </svg>
                  </span>
                  <span className="text-xs font-bold text-white tracking-wide">
                    Follow on Whatsapp
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 text-white/90" />
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Green Login Modal matching Screenshot 4 */}
      {loginOpen && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/55 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLoginOpen(false);
          }}
        >
          <div className="w-full max-w-[400px] rounded-xl bg-[#1E8067] p-5 text-white shadow-2xl">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setLoginOpen(false)}
                className="rounded p-1 text-white/90 hover:bg-white/10"
                aria-label="Back"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={() => setLoginOpen(false)}
                className="grid h-7 w-7 place-items-center rounded-full bg-black text-white hover:bg-gray-900 shadow"
                aria-label="Close login modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="my-3 flex justify-center">
              <BrandLogo compact className="w-40" />
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await login(modalUserId || 'Demo User', modalPassword);
                if (res.success) {
                  setLoginOpen(false);
                  showToast(res.message || 'Login successful', 'success');
                } else {
                  showToast(res.message || 'Login failed', 'error');
                }
              }}
              className="space-y-3.5"
            >
              <div className="grid grid-cols-[135px_1fr] gap-2.5">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-emerald-100">
                    Login with
                  </label>
                  <div className="relative">
                    <select
                      value={modalLoginMethod}
                      onChange={(e) => setModalLoginMethod(e.target.value as 'Username' | 'Phone Number')}
                      className="h-10 w-full appearance-none rounded bg-white px-2.5 pr-7 text-xs font-semibold text-gray-800 focus:outline-none"
                    >
                      <option value="Username">Username</option>
                      <option value="Phone Number">Phone Number</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-500" />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-emerald-100">
                    {modalLoginMethod === 'Phone Number' ? 'Phone Number' : 'Username'}
                  </label>
                  <input
                    type={modalLoginMethod === 'Phone Number' ? 'tel' : 'text'}
                    required
                    value={modalUserId}
                    onChange={(e) => setModalUserId(e.target.value)}
                    placeholder={modalLoginMethod === 'Phone Number' ? 'Phone Number' : 'Username'}
                    className="h-10 w-full rounded bg-white px-3 text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-emerald-100">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={modalPassword}
                    onChange={(e) => setModalPassword(e.target.value)}
                    placeholder="Enter Password"
                    className="h-10 w-full rounded bg-white px-3 pr-9 text-xs text-gray-800 placeholder:text-gray-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <p className="text-[11px] text-emerald-100/90">Forgot Password/Username</p>

              <button
                type="submit"
                className="h-10 w-full rounded bg-white text-xs font-bold text-gray-900 shadow-sm hover:bg-gray-100"
              >
                Login
              </button>

              <button
                type="button"
                onClick={async () => {
                  const res = await login('demo', 'password');
                  setLoginOpen(false);
                  showToast(res.message || 'Logged in as Demo User', res.success ? 'success' : 'error');
                }}
                className="h-10 w-full rounded bg-[#FACC15] text-xs font-bold text-gray-900 shadow-sm hover:bg-[#EAB308]"
              >
                Demo login
              </button>

              <p className="text-center text-xs text-white">
                New User?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setLoginOpen(false);
                    setSignupOpen(true);
                  }}
                  className="font-bold underline"
                >
                  Signup
                </button>
              </p>

              <button
                type="button"
                onClick={() => showToast('Demo APK download notice', 'success')}
                className="flex h-10 w-full items-center justify-center gap-2 rounded bg-[#56B870] text-xs font-bold text-white hover:bg-[#4AA862]"
              >
                <Download className="h-4 w-4" />
                Download .apk
              </button>

              <button
                type="button"
                onClick={() => showToast('WhatsApp support (demo)', 'success')}
                className="flex h-10 w-full items-center justify-center gap-2 rounded bg-[#EAB308] text-xs font-bold text-gray-900 hover:bg-[#CA8A04]"
              >
                <MessageCircle className="h-4 w-4" />
                Contact On WhatsApp
              </button>

              <button
                type="button"
                onClick={() => showToast('Share link copied (demo)', 'success')}
                className="flex h-10 w-full items-center justify-center gap-2 rounded border border-white/25 bg-[#1B8A61] text-xs font-bold text-white hover:bg-[#177753]"
              >
                <Share2 className="h-4 w-4" />
                Share This APK With Friends
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Green Sign Up Modal matching Screenshot 5 */}
      {signupOpen && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/55 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSignupOpen(false);
          }}
        >
          <div className="w-full max-w-[420px] rounded-2xl bg-[#1E8067] p-5 sm:p-6 text-white shadow-2xl max-h-[94vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setSignupOpen(false)}
                className="rounded p-1 text-white/90 hover:bg-white/10"
                aria-label="Back"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={() => setSignupOpen(false)}
                className="grid h-7 w-7 place-items-center rounded-full bg-black text-white hover:bg-gray-900 shadow"
                aria-label="Close signup modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="my-3 flex justify-center">
              <BrandLogo compact className="w-40" />
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (signupPassword && signupConfirmPassword && signupPassword !== signupConfirmPassword) {
                  showToast('Passwords do not match', 'error');
                  return;
                }
                const res = await signup({
                  username: signupUsername || 'New User',
                  phone: signupPhone,
                  password: signupPassword,
                  campaignCode: signupCampaignCode,
                });
                if (res.success) {
                  setSignupOpen(false);
                  showToast(res.message || 'Registration successful! Welcome to Lotus777', 'success');
                } else {
                  showToast(res.message || 'Registration failed', 'error');
                }
              }}
              className="space-y-2.5"
            >
              <p className="text-[11px] font-semibold text-white/95">Get OTP via:</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setOtpChannel('whatsapp')}
                  className={clsx(
                    'flex h-9 items-center justify-between px-2.5 rounded-lg border text-xs font-semibold transition',
                    otpChannel === 'whatsapp'
                      ? 'border-[#22c55e] bg-white/20 text-white shadow-inner'
                      : 'border-white/20 bg-white/10 text-white/80 hover:bg-white/15'
                  )}
                >
                  <span className="flex items-center gap-1.5 truncate">
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 fill-[#25D366]" xmlns="http://www.w3.org/2000/svg">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                    </svg>
                    <span className="text-[11px]">WhatsApp OTP</span>
                  </span>
                  <span
                    className={clsx(
                      'flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border',
                      otpChannel === 'whatsapp'
                        ? 'border-white bg-[#25D366]'
                        : 'border-white/50 bg-transparent'
                    )}
                  >
                    {otpChannel === 'whatsapp' && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setOtpChannel('sms')}
                  className={clsx(
                    'flex h-9 items-center justify-between px-2.5 rounded-lg border text-xs font-semibold transition',
                    otpChannel === 'sms'
                      ? 'border-[#22c55e] bg-white/20 text-white shadow-inner'
                      : 'border-white/20 bg-white/10 text-white/80 hover:bg-white/15'
                  )}
                >
                  <span className="flex items-center gap-1.5 truncate">
                    <MessageCircle className="h-3.5 w-3.5 shrink-0 text-blue-400" />
                    <span className="text-[11px]">SMS / Text OTP</span>
                  </span>
                  <span
                    className={clsx(
                      'flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border',
                      otpChannel === 'sms'
                        ? 'border-white bg-[#25D366]'
                        : 'border-white/50 bg-transparent'
                    )}
                  >
                    {otpChannel === 'sms' && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                  </span>
                </button>
              </div>

              {/* Phone row with integrated dropdown & Get OTP button */}
              <div className="flex h-10 w-full items-center rounded-md bg-white border border-gray-200 overflow-hidden shadow-xs">
                <div className="relative flex items-center border-r border-gray-200 px-2.5">
                  <select className="appearance-none bg-transparent pr-4 text-xs font-bold text-gray-800 focus:outline-none cursor-pointer">
                    <option value="+91">+91</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-1 h-3 w-3 text-gray-500" />
                </div>
                <input
                  type="tel"
                  placeholder="Phone Number"
                  value={signupPhone}
                  onChange={(e) => setSignupPhone(e.target.value)}
                  className="h-full flex-1 px-3 text-xs font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => showToast('OTP sent to phone', 'success')}
                  className="mr-1.5 rounded bg-gray-200 hover:bg-gray-300 px-3 py-1.5 text-[11px] font-bold text-gray-600 transition shadow-xs"
                >
                  Get OTP
                </button>
              </div>

              {/* OTP row with integrated Verify OTP button */}
              <div className="flex h-10 w-full items-center rounded-md bg-white border border-gray-200 overflow-hidden shadow-xs">
                <input
                  type="text"
                  placeholder="Enter OTP"
                  value={signupOtp}
                  onChange={(e) => setSignupOtp(e.target.value)}
                  className="h-full flex-1 px-3 text-xs font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => showToast('OTP verified successfully', 'success')}
                  className="mr-1.5 rounded bg-gray-200 hover:bg-gray-300 px-3 py-1.5 text-[11px] font-bold text-gray-500 transition shadow-xs"
                >
                  Verify OTP
                </button>
              </div>

              <input
                type="text"
                placeholder="Enter your username"
                value={signupUsername}
                onChange={(e) => setSignupUsername(e.target.value)}
                className="h-10 w-full rounded-md bg-white px-3 text-xs font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none border border-gray-200 shadow-xs"
              />

              <div className="relative">
                <input
                  type={signupShowPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  className="h-10 w-full rounded-md bg-white px-3 pr-9 text-xs font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none border border-gray-200 shadow-xs"
                />
                <button
                  type="button"
                  onClick={() => setSignupShowPassword(!signupShowPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  aria-label="Toggle password visibility"
                >
                  {signupShowPassword ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </button>
              </div>

              <div className="relative">
                <input
                  type={signupShowConfirmPassword ? 'text' : 'password'}
                  placeholder="Enter your confirm password"
                  value={signupConfirmPassword}
                  onChange={(e) => setSignupConfirmPassword(e.target.value)}
                  className="h-10 w-full rounded-md bg-white px-3 pr-9 text-xs font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none border border-gray-200 shadow-xs"
                />
                <button
                  type="button"
                  onClick={() => setSignupShowConfirmPassword(!signupShowConfirmPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  aria-label="Toggle confirm password visibility"
                >
                  {signupShowConfirmPassword ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </button>
              </div>

              <input
                type="text"
                placeholder="Enter Campaign Code"
                value={signupCampaignCode}
                onChange={(e) => setSignupCampaignCode(e.target.value)}
                className="h-10 w-full rounded-md bg-white px-3 text-xs font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none border border-gray-200 shadow-xs"
              />

              <button
                type="submit"
                className="h-10 w-full rounded-md bg-[#FACC15] text-xs font-bold text-gray-900 hover:bg-[#EAB308] shadow-sm transition active:scale-[0.99]"
              >
                Register
              </button>

              <button
                type="button"
                onClick={() => showToast('OTP sent successfully (demo)', 'success')}
                className="h-10 w-full rounded-md bg-[#3B82F6] text-xs font-bold text-white hover:bg-[#2563EB] shadow-sm transition active:scale-[0.99]"
              >
                Send OTP
              </button>

              <p className="text-center text-xs text-white pt-1">
                Already have account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setSignupOpen(false);
                    setLoginOpen(true);
                  }}
                  className="font-bold underline hover:text-yellow-300 transition"
                >
                  Sign in
                </button>
              </p>
            </form>
          </div>
        </div>
      )}
      {/* Account Right-Side Slide-Over Drawer */}
      <AccountDrawer open={userMenuOpen} onClose={() => setUserMenuOpen(false)} />
    </>
  );
}
