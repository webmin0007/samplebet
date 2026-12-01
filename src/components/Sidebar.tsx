'use client';

import { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import clsx from 'clsx';
import { ChevronDown, ChevronLeft, ChevronRight, Home, Star } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { matches } from '@/data/matches';

const DRILLDOWN_LEAGUES: Record<string, string[]> = {
  cricket: [
    'International Twenty20 Matches',
    'Pakistan / Quaid e-Azam Trophy',
    'Simulated Reality League / Big Bash League SRL',
    'WBBL',
    'Simulated Reality League / Pakistan Super League SRL',
    'Simulated Reality League / SA T20 League SRL',
  ],
  football: [
    'Simulated Reality League / Turkey Super Lig SRL',
    'Turkiye Amateur / 2. Lig',
    'Simulated Reality League / Serie A SRL',
    'Friendlies Women\'s International',
    'Ukraine / Persha Liga',
    'Belgian Pro League',
  ],
  tennis: [
    'Challenger / ATP Challenger Florianopolis, Brazil Men Singles',
    'UTR PTT Gyor Men 03',
    'Monastir Challenger 2026',
    'Challenger / ATP Challenger Hersonissos 4, Greece Men Singles',
    'Florianopolis Challenger 2026',
  ],
};

export interface SidebarItem {
  label: string;
  href: string;
  svgIcon?: string;
  customIcon?: React.ReactNode;
}

export function Sidebar() {
  const pathname = usePathname() || '/';
  const router = useRouter();
  const { isLoggedIn } = useAuth();
  const { showToast } = useToast();

  const isMatchPage = pathname.startsWith('/match/');
  const isTopMatchesPage = pathname.startsWith('/top-matches');
  const isSportPage = pathname.startsWith('/sports/');

  const activeMatch = isMatchPage
    ? matches.find((m) => m.id === pathname.split('/')[2]) || matches[0]
    : null;
  const activeSportId = activeMatch
    ? activeMatch.sportId
    : isSportPage
      ? pathname.split('/')[2] || 'cricket'
      : 'cricket';

  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState('English(EN)');

  const checkScroll = () => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    setCanScrollUp(scrollTop > 4);
    setCanScrollDown(scrollTop + clientHeight < scrollHeight - 4);
  };

  useEffect(() => {
    checkScroll();
  }, []);

  const scrollUp = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ top: -140, behavior: 'smooth' });
    }
  };

  const scrollDown = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ top: 140, behavior: 'smooth' });
    }
  };

  const handleLanguageChange = (lang: string) => {
    setSelectedLanguage(lang);
    showToast(`Language set to ${lang}`, 'success');
  };

  const sidebarItems: SidebarItem[] = [
    {
      label: 'Cricket',
      href: '/sports/cricket',
      svgIcon: '/assets/extractpics-files/cricket-sidebar-icon-C5omyrdc-extractpics.svg',
    },
    {
      label: 'Football',
      href: '/sports/football',
      svgIcon: '/assets/extractpics-files/football-sidebar-icon-C_dnYWzd-extractpics.svg',
    },
    {
      label: 'Tennis',
      href: '/sports/tennis',
      customIcon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none">
          <circle cx="12" cy="12" r="9.5" fill="#84CC16" />
          <path d="M4.5 7.5C7.5 9 9.5 12 9.5 16.5" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M19.5 16.5C16.5 15 14.5 12 14.5 7.5" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      label: 'Horse Racing',
      href: '/sports/horse-racing',
      customIcon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="#8B4513">
          <path d="M20 7c-.5-1.5-2-2-3-2l-2-2c-.5-.5-1.5-.5-2 0l-1.5 2c-.5.5-1 1-1.5 1.5L8 7c-1.5 0-2.5 1-2.5 2.5 0 .5.2 1 .5 1.5L4 13c-.5.5-.5 1.5 0 2l1.5 1.5L7 16l3 4c.5.5 1.5.5 2 0l1-1 3.5 1c.5 0 1-.2 1.5-.5L20 17v-4c0-.5-.2-1-.5-1.5L20 9V7z" />
        </svg>
      ),
    },
    {
      label: 'Greyhound Racing',
      href: '/sports/greyhound-racing',
      customIcon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="#0284C7">
          <path d="M3 14c2-1 4-1.5 6-1 1.5.4 3 1.2 4.5 1.2s3-.8 4.5-2.2l2-2c.5-.5 1.2-.8 2-.8h1v2c-.5.2-1 .5-1.5.9l-2 2c-1.5 1.5-3.2 2.5-5.2 2.5-2 0-3.8-.8-5.3-1.6L5 16l-2 1v-3z" />
          <circle cx="20.5" cy="8.5" r="1.5" />
        </svg>
      ),
    },
    {
      label: 'Sportsbook',
      href: '/sportsbook',
      customIcon: (
        <svg viewBox="0 0 24 24" className="h-[21px] w-[21px] shrink-0" fill="#EAB308">
          <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94A5.01 5.01 0 0 0 11 15.9V19H8v2h8v-2h-3v-3.1c1.8-.45 3.19-1.92 3.61-3.96C19.08 11.63 21 9.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z" />
        </svg>
      ),
    },
    {
      label: 'Casino',
      href: '/casino',
      customIcon: (
        <svg viewBox="0 0 24 24" className="h-[21px] w-[21px] shrink-0" fill="none">
          <rect x="7" y="3" width="13" height="17" rx="2" fill="#FFFFFF" stroke="#9CA3AF" strokeWidth="1.2" />
          <rect x="4" y="5" width="13" height="17" rx="2" fill="#FFFFFF" stroke="#6B7280" strokeWidth="1.2" transform="rotate(-8 4 5)" />
          <path d="M9 13.5c-.5-1.5-2-1.5-2.5 0-.5 1.5 2.5 3 2.5 3s3-1.5 2.5-3c-.5-1.5-2-1.5-2.5 0z" fill="#DC2626" />
        </svg>
      ),
    },
    {
      label: 'Aviator',
      href: '/aviator',
      customIcon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-red-600" fill="currentColor">
          <path d="M12 2.5c-2.5 4-4 8.5-4 13.5l2-1 2 4.5 2-4.5 2 1c0-5-1.5-9.5-4-13.5zM6 14.5l-3 1.5 1 3 3.5-.5L6 14.5zm12 0l-1.5 4 3.5.5 1-3-3-1.5z" />
        </svg>
      ),
    },
    {
      label: 'Slot Games',
      href: '/slot-games',
      customIcon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none">
          <rect x="3" y="3" width="18" height="18" rx="4" fill="#DC2626" />
          <circle cx="8" cy="8" r="1.5" fill="#FFFFFF" />
          <circle cx="16" cy="8" r="1.5" fill="#FFFFFF" />
          <circle cx="12" cy="12" r="1.5" fill="#FFFFFF" />
          <circle cx="8" cy="16" r="1.5" fill="#FFFFFF" />
          <circle cx="16" cy="16" r="1.5" fill="#FFFFFF" />
        </svg>
      ),
    },
    {
      label: 'Binary',
      href: '/sports/binary',
      customIcon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none">
          <rect x="4" y="11" width="3.5" height="9" rx="1" fill="#06B6D4" />
          <rect x="10.25" y="6" width="3.5" height="14" rx="1" fill="#0891B2" />
          <rect x="16.5" y="3" width="3.5" height="17" rx="1" fill="#0E7490" />
        </svg>
      ),
    },
    {
      label: 'Politics',
      href: '/sports/politics',
      customIcon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="#D97706">
          <path d="M12 2L3 7v2h18V7L12 2zm-7 8h2v8H5v-8zm5 0h2v8h-2v-8zm5 0h2v8h-2v-8zm5 0h2v8h-2v-8zM2 20v2h20v-2H2z" />
        </svg>
      ),
    },
    {
      label: 'Table Tennis',
      href: '/sports/table-tennis',
      customIcon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none">
          <circle cx="11" cy="9" r="6.5" fill="#DC2626" />
          <path d="M15.5 13.5l4 6.5c.4.6 1.2.7 1.8.3.6-.4.7-1.2.3-1.8l-4-6.5" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="5" cy="17" r="2.2" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="0.8" />
        </svg>
      ),
    },
    {
      label: 'Basketball',
      href: '/sports/basketball',
      customIcon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none">
          <circle cx="12" cy="12" r="9" fill="#EA580C" />
          <circle cx="12" cy="12" r="9" stroke="#1F2937" strokeWidth="1.2" />
          <line x1="3" y1="12" x2="21" y2="12" stroke="#1F2937" strokeWidth="1.2" />
          <line x1="12" y1="3" x2="12" y2="21" stroke="#1F2937" strokeWidth="1.2" />
          <path d="M5.5 5.5c4 3 4 10 0 13" stroke="#1F2937" strokeWidth="1.2" />
          <path d="M18.5 5.5c-4 3-4 10 0 13" stroke="#1F2937" strokeWidth="1.2" />
        </svg>
      ),
    },
    {
      label: 'Baseball',
      href: '/sports/baseball',
      customIcon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none">
          <circle cx="12" cy="12" r="9" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
          <path d="M7 4.5c3 3.5 3 11.5 0 15" stroke="#DC2626" strokeWidth="1.4" strokeDasharray="1.5 1.5" />
          <path d="M17 4.5c-3 3.5-3 11.5 0 15" stroke="#DC2626" strokeWidth="1.4" strokeDasharray="1.5 1.5" />
        </svg>
      ),
    },
    {
      label: 'Ice Hockey',
      href: '/sports/ice-hockey',
      customIcon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none">
          <path d="M4 4l9 12 3-1-8-11H4z" fill="#3B82F6" />
          <path d="M20 4l-9 12-3-1 8-11h4z" fill="#F59E0B" />
          <ellipse cx="12" cy="20" rx="3.5" ry="1.5" fill="#1E293B" />
        </svg>
      ),
    },
    {
      label: 'Volleyball',
      href: '/sports/volleyball',
      customIcon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none">
          <circle cx="12" cy="12" r="9" fill="#FACC15" stroke="#0284C7" strokeWidth="1.5" />
          <path d="M12 3v9H3" stroke="#0284C7" strokeWidth="1.5" />
          <path d="M12 12l6.5 6.5" stroke="#0284C7" strokeWidth="1.5" />
          <path d="M12 12l-6.5 6.5" stroke="#0284C7" strokeWidth="1.5" />
          <path d="M12 3c4 3 6.5 4 9 4" stroke="#0284C7" strokeWidth="1.2" />
        </svg>
      ),
    },
    {
      label: 'Kabaddi',
      href: '/sports/kabaddi',
      svgIcon: '/assets/extractpics-files/kabaddi-qCa6OpZi-extractpics.svg',
    },
    {
      label: 'Other',
      href: '/sports/other',
      svgIcon: '/assets/extractpics-files/cricket-icon-utIDTbmH-extractpics.svg',
    },
    {
      label: 'Promotions',
      href: isLoggedIn ? '/promotions' : '/login?redirect=/promotions',
      svgIcon: '/assets/extractpics-files/promotionIcon-DApZ-kx9-extractpics.svg',
    },
    {
      label: 'Game Rules',
      href: '/game-rules',
      customIcon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-gray-800" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
          <polyline points="10 9 9 9 8 9" />
        </svg>
      ),
    },
  ];

  if (isMatchPage || isTopMatchesPage || isSportPage) {
    const sportMeta = sidebarItems.find((s) => s.href === `/sports/${activeSportId}`);
    const sportTitle = isTopMatchesPage
      ? 'Top Matches'
      : sportMeta?.label || activeSportId.replace('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    const leagues = DRILLDOWN_LEAGUES[activeSportId] || DRILLDOWN_LEAGUES.cricket;

    return (
      <aside className="hidden w-[240px] xl:w-[250px] shrink-0 p-3 lg:block">
        <div className="sticky top-[120px] overflow-hidden rounded-xl border border-gray-200/90 bg-white shadow-sm">
          {/* Top Matches */}
          <Link
            href="/top-matches"
            className={clsx(
              'flex h-[46px] items-center gap-3 border-b border-gray-100 px-4 text-[13px] font-semibold transition-colors',
              isTopMatchesPage ? 'bg-gray-100 text-gray-900 font-bold' : 'text-gray-800 hover:bg-gray-50'
            )}
          >
            <Star className="h-4 w-4 text-[#EAB308]" />
            <span>Top Matches</span>
          </Link>

          {/* Sports */}
          <Link
            href="/"
            className="flex h-[46px] items-center gap-3 border-b border-gray-100 px-4 text-[13px] font-semibold text-gray-800 hover:bg-gray-50 transition-colors"
          >
            <Home className="h-4 w-4 fill-gray-900 text-gray-900" />
            <span>Sports</span>
          </Link>

          {/* Active Dark Slate Header */}
          <div className="flex h-[46px] items-center gap-3 bg-[#2C3E50] px-4 text-[13px] font-bold text-white">
            {isTopMatchesPage ? (
              <Star className="h-4 w-4 text-[#FACC15]" />
            ) : sportMeta?.svgIcon ? (
              <Image
                src={sportMeta.svgIcon}
                alt={sportTitle}
                width={18}
                height={18}
                className="h-4.5 w-4.5 shrink-0 object-contain"
              />
            ) : (
              sportMeta?.customIcon
            )}
            <span className="truncate">{sportTitle}</span>
          </div>

          {/* Previous Button */}
          <button
            type="button"
            onClick={() => router.back()}
            className="flex h-[44px] w-full items-center gap-3 border-b border-gray-200 bg-[#E5E7EB] px-4 text-left text-[13px] font-semibold text-gray-700 hover:bg-gray-300/80 transition-colors"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#4B5563] text-white">
              <ChevronLeft className="h-3.5 w-3.5" />
            </span>
            <span>Previous</span>
          </button>

          {/* Leagues / Tournaments List */}
          <div className="divide-y divide-gray-100 max-h-[calc(100vh-330px)] overflow-y-auto scrollbar-thin">
            {leagues.map((lg) => (
              <Link
                key={lg}
                href={`/sports/${activeSportId}`}
                className="flex items-center justify-between gap-2 px-4 py-3 text-[12px] font-semibold text-gray-800 hover:bg-gray-50 transition-colors"
              >
                <span className="leading-snug">{lg}</span>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-gray-700" />
              </Link>
            ))}
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside className="hidden w-[260px] xl:w-[270px] shrink-0 p-3 lg:block">
      <div className="sticky top-[120px] flex max-h-[calc(100vh-135px)] flex-col overflow-hidden rounded-xl border border-gray-200/90 bg-white shadow-sm">
        {/* Top Up Indicator Arrow */}
        <button
          onClick={scrollUp}
          aria-label="Scroll menu up"
          className={clsx(
            'flex h-5 w-full shrink-0 items-center justify-center border-b border-gray-100 bg-gray-50/80 transition-colors',
            canScrollUp ? 'cursor-pointer text-gray-700 hover:bg-gray-100' : 'cursor-default text-gray-300'
          )}
        >
          <svg className="h-2.5 w-2.5 fill-current" viewBox="0 0 24 24">
            <path d="M12 6l-8 10h16z" />
          </svg>
        </button>

        {/* Scrollable Items Container */}
        <div
          ref={scrollRef}
          onScroll={checkScroll}
          className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 hover:scrollbar-thumb-gray-400"
        >
          <nav>
            {sidebarItems.map((item) => {
              const active = pathname === item.href;

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={clsx(
                    'flex h-[48px] items-center gap-3.5 border-b border-gray-100/90 px-4 text-[13.5px] transition-colors',
                    active
                      ? 'bg-[#EAEAEA] font-bold text-gray-900'
                      : 'font-semibold text-gray-800 hover:bg-gray-50'
                  )}
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                    {item.svgIcon ? (
                      <Image
                        src={item.svgIcon}
                        alt={item.label}
                        width={20}
                        height={20}
                        className="h-5 w-5 shrink-0 object-contain"
                      />
                    ) : (
                      item.customIcon
                    )}
                  </span>
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Change Language Section (Matched to Screenshot 2 & 5) */}
          <div className="border-t border-gray-100 bg-gray-50/60">
            <div className="bg-gray-100/90 px-3.5 py-2">
              <p className="text-[11px] font-bold text-gray-700">Change Language</p>
            </div>
            <div className="p-3">
              <div className="relative">
                <select
                  value={selectedLanguage}
                  onChange={(e) => handleLanguageChange(e.target.value)}
                  className="h-9 w-full appearance-none rounded border border-gray-300 bg-white px-3 pr-8 text-xs font-semibold text-gray-800 focus:border-[#1E8067] focus:outline-none"
                >
                  <option value="English(EN)">English(EN)</option>
                  <option value="Hindi (HI)">हिन्दी (HI)</option>
                  <option value="Telugu (TE)">తెలుగు (TE)</option>
                  <option value="Tamil (TA)">தமிழ் (TA)</option>
                  <option value="Bengali (BN)">বাংলা (BN)</option>
                  <option value="Marathi (MR)">मराठी (MR)</option>
                  <option value="Kannada (KN)">ಕನ್ನಡ (KN)</option>
                </select>
                <div className="pointer-events-none absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1 border-l border-gray-200 pl-2">
                  <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Down Indicator Arrow */}
        <button
          onClick={scrollDown}
          aria-label="Scroll menu down"
          className={clsx(
            'flex h-5 w-full shrink-0 items-center justify-center border-t border-gray-100 bg-gray-50/80 transition-colors',
            canScrollDown ? 'cursor-pointer text-gray-700 hover:bg-gray-100' : 'cursor-default text-gray-300'
          )}
        >
          <svg className="h-2.5 w-2.5 fill-current" viewBox="0 0 24 24">
            <path d="M12 18l8-10H4z" />
          </svg>
        </button>

        {/* Follow on Whatsapp Footer (100% matched to Lotus365 Screenshot 2 & 5) */}
        <div className="shrink-0 border-t border-gray-200 bg-white p-3">
          <p className="mb-2 text-[10.5px] font-bold uppercase tracking-wider text-gray-500">
            FOLLOW US
          </p>
          <button
            onClick={() => showToast('Opening official WhatsApp channel (demo)', 'success')}
            className="flex h-[44px] w-full items-center justify-between rounded-lg bg-[#157A55] px-3 text-white shadow-sm transition hover:bg-[#116848]"
          >
            <span className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#25D366] shadow-sm">
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white" xmlns="http://www.w3.org/2000/svg">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
              </span>
              <span className="whitespace-nowrap text-xs font-bold text-white tracking-wide sm:text-[13px]">
                Follow on Whatsapp
              </span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-white/90" />
          </button>
        </div>
      </div>
    </aside>
  );
}
