'use client';

import React, { useMemo } from 'react';
import { Info, Star } from 'lucide-react';
import clsx from 'clsx';
import type { BetSelection, ExchangeMarket, PlacedBet } from '@/types';
import {
  FANCY_CATEGORIES,
  getMarketLimitsLabel,
  type FancyCategory,
  type FancyMarketGroups,
} from '@/lib/providers/sports/fancy-grouping';
import { isMarketTradeable } from '@/lib/providers/sports/odds-math';
import { InlineBetslip } from './InlineBetslip';

/** Grid tracks shared between Fancy headers and rows: title | No/Yes (92px) | limits (106px). */
const FANCY_ROW_GRID = 'grid grid-cols-[1fr_92px_106px] items-center';

export interface FancyMarketsGridProps {
  matchId: string;
  matchTitle: string;
  groups: FancyMarketGroups;
  /** Main switcher between `fancy` and `premium` sections. */
  sectionMode: 'fancy' | 'premium';
  onChangeSectionMode: (mode: 'fancy' | 'premium') => void;
  /** Selected Fancy category filter (`All` or one of `FANCY_CATEGORIES`). */
  activeCategory: string;
  onChangeCategory: (category: string) => void;
  /** Live user selections & open bets for active cell rings / Book badges. */
  activeSelection: BetSelection | undefined;
  isSelected: (matchId: string, label: string, type: 'back' | 'lay') => boolean;
  placedBets: PlacedBet[];
  onPickCell: (sel: Omit<BetSelection, 'id' | 'stake'>) => void;
  onClearSelection: () => void;
  onShowRules: () => void;
  /** Content rendered inside the `PREMIUM NEW` tab panel. */
  premiumContent: React.ReactNode;
  isStarred?: boolean;
  onToggleStar?: () => void;
}

interface BinaryCellSlot {
  topText: string;
  bottomText: string;
  tone: 'pink' | 'blue';
  selectionLabel: string;
  selectionType: 'back' | 'lay';
  enabled: boolean;
  payload: Omit<BetSelection, 'id' | 'stake'>;
}

function formatLiquidity(size: number): string {
  if (!Number.isFinite(size) || size <= 0) return '1000K';
  if (size >= 100_000) return `${(size / 1000).toFixed(0)}K`;
  if (size >= 1000) return `${(size / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(Math.round(size));
}

function getLockLabel(market: ExchangeMarket): string {
  if (market.stale) return 'SUSPENDED';
  if (market.status === 'BALL_RUNNING') return 'BALL RUNNING';
  return market.status || 'SUSPENDED';
}

function formatDigitRunnerName(name: string): string {
  const trimmed = name.trim();
  if (/^[0-9]$/.test(trimmed)) return `${trimmed} Number`;
  return trimmed;
}

function findYesNoRunners(market: ExchangeMarket) {
  if (market.format !== 'decimal' || market.runners.length !== 2) return null;
  const noRunner = market.runners.find((r) => /^no$/i.test(r.name.trim()));
  const yesRunner = market.runners.find((r) => /^yes$/i.test(r.name.trim()));
  if (!noRunner || !yesRunner) return null;
  return { noRunner, yesRunner };
}

function isOddEvenDecimalMarket(market: ExchangeMarket): boolean {
  if (market.format !== 'decimal' || market.runners.length !== 2) return false;
  return (
    market.runners.some((r) => /^odd$/i.test(r.name.trim())) &&
    market.runners.some((r) => /^even$/i.test(r.name.trim()))
  );
}

/**
 * Builds the `[left, right]` button descriptors for any binary inline row
 * (Line/Range `No|Yes`, decimal `Yes/No`, or decimal `Odd/Even`).
 */
function buildBinarySlots(
  market: ExchangeMarket,
  matchId: string,
  matchTitle: string,
  tradeable: boolean
): [BinaryCellSlot | null, BinaryCellSlot | null] | null {
  const yesNo = findYesNoRunners(market);
  if (yesNo) {
    const buildRunnerSlot = (
      runner: ExchangeMarket['runners'][number],
      tone: 'pink' | 'blue'
    ): BinaryCellSlot | null => {
      const cell = runner.back[0];
      if (!cell) return null;
      const label = `${market.name} - ${runner.name}`;
      return {
        topText: cell.price.toFixed(2),
        bottomText: formatLiquidity(cell.size),
        tone,
        selectionLabel: label,
        selectionType: 'back',
        enabled: tradeable && (!runner.status || runner.status === 'OPEN'),
        payload: {
          matchId,
          matchTitle,
          marketLabel: label,
          type: 'back',
          odds: Math.round(cell.price * 100) / 100,
          marketId: market.id,
          marketName: market.name,
          marketType: 'fancy',
          format: 'decimal',
          runnerId: runner.id,
          selectionName: runner.name,
        },
      };
    };
    return [
      buildRunnerSlot(yesNo.noRunner, 'pink'),
      buildRunnerSlot(yesNo.yesRunner, 'blue'),
    ];
  }

  if (isOddEvenDecimalMarket(market)) {
    const oddRunner =
      market.runners.find((r) => /^odd$/i.test(r.name.trim())) || market.runners[0];
    const evenRunner =
      market.runners.find((r) => /^even$/i.test(r.name.trim())) || market.runners[1];
    const buildOddEvenSlot = (
      runner: ExchangeMarket['runners'][number],
      subLabel: string
    ): BinaryCellSlot | null => {
      const cell = runner.back[0];
      if (!cell) return null;
      const label = `${market.name} - ${runner.name}`;
      return {
        topText: cell.price.toFixed(2),
        bottomText: subLabel,
        tone: 'blue',
        selectionLabel: label,
        selectionType: 'back',
        enabled: tradeable && (!runner.status || runner.status === 'OPEN'),
        payload: {
          matchId,
          matchTitle,
          marketLabel: label,
          type: 'back',
          odds: Math.round(cell.price * 100) / 100,
          marketId: market.id,
          marketName: market.name,
          marketType: 'fancy',
          format: 'decimal',
          runnerId: runner.id,
          selectionName: runner.name,
        },
      };
    };
    return [buildOddEvenSlot(oddRunner, 'Odd'), buildOddEvenSlot(evenRunner, 'Even')];
  }

  if (market.format === 'decimal') {
    return null;
  }

  const runner = market.runners[0];
  const noCell = runner?.lay[0];
  const yesCell = runner?.back[0];
  const isRange = market.format === 'range';

  const leftSlot: BinaryCellSlot | null =
    !isRange && noCell && runner
      ? {
          topText: String(noCell.price),
          bottomText: String(noCell.size || 100),
          tone: 'pink',
          selectionLabel: market.name,
          selectionType: 'lay',
          enabled: tradeable,
          payload: {
            matchId,
            matchTitle,
            marketLabel: market.name,
            type: 'lay',
            odds: noCell.price,
            marketId: market.id,
            marketName: market.name,
            marketType: 'fancy',
            format: 'line',
            runnerId: runner.id,
            selectionName: runner.name,
            line: noCell.price,
            rate: noCell.size > 0 ? noCell.size : 100,
          },
        }
      : null;

  const rightSlot: BinaryCellSlot | null =
    yesCell && runner
      ? {
          topText:
            isRange && yesCell.width
              ? `${yesCell.price}–${yesCell.price + yesCell.width - 1}`
              : String(yesCell.price),
          bottomText: String(yesCell.size || 100),
          tone: 'blue',
          selectionLabel: market.name,
          selectionType: 'back',
          enabled: tradeable,
          payload: {
            matchId,
            matchTitle,
            marketLabel: market.name,
            type: 'back',
            odds: yesCell.price,
            marketId: market.id,
            marketName: market.name,
            marketType: 'fancy',
            format: market.format,
            runnerId: runner.id,
            selectionName: runner.name,
            line: yesCell.price,
            rate: yesCell.size > 0 ? yesCell.size : 100,
            rangeWidth: isRange ? (yesCell.width ?? 1) : undefined,
          },
        }
      : null;

  return [leftSlot, rightSlot];
}

/** Single compact fancy row inside either the LINE spotlight or a category card. */
function FancyMarketRow({
  market,
  matchId,
  matchTitle,
  activeSelection,
  isSelected,
  hasPlacedBook,
  onPickCell,
  onClearSelection,
}: {
  market: ExchangeMarket;
  matchId: string;
  matchTitle: string;
  activeSelection: BetSelection | undefined;
  isSelected: (matchId: string, label: string, type: 'back' | 'lay') => boolean;
  hasPlacedBook: boolean;
  onPickCell: (sel: Omit<BetSelection, 'id' | 'stake'>) => void;
  onClearSelection: () => void;
}) {
  const tradeable = isMarketTradeable(market);
  const lockText = getLockLabel(market);
  const isRowSelected =
    activeSelection &&
    activeSelection.matchId === matchId &&
    activeSelection.marketId === market.id;

  const binarySlots = buildBinarySlots(market, matchId, matchTitle, tradeable);

  if (binarySlots) {
    return (
      <div className="border-b border-[#e5e7eb] bg-white last:border-b-0">
        <div className={FANCY_ROW_GRID}>
          <div className="flex min-w-0 items-center justify-between gap-1 px-2.5 py-1.5">
            <span className="truncate text-[11px] font-bold text-[#212529]" title={market.name}>
              {market.name}
            </span>
            {hasPlacedBook && (
              <span className="shrink-0 rounded bg-[#dc2626] px-1.5 py-0.5 text-[9px] font-bold leading-none text-white">
                Book
              </span>
            )}
          </div>

          <div className="relative grid grid-cols-2 border-l border-white">
            {binarySlots.map((slot, slotIdx) =>
              slot ? (
                <button
                  key={slotIdx}
                  type="button"
                  disabled={!slot.enabled}
                  onClick={() => onPickCell(slot.payload)}
                  className={clsx(
                    'flex h-9 flex-col items-center justify-center',
                    slotIdx === 0 && 'border-r border-white',
                    slot.tone === 'pink'
                      ? 'bg-[#FAA9BA] hover:bg-[#f48da3]'
                      : 'bg-[#72BBEF] hover:bg-[#53aee9]',
                    isSelected(matchId, slot.selectionLabel, slot.selectionType) &&
                      'ring-2 ring-inset ring-[#0f2462]'
                  )}
                >
                  <span className="text-[12px] font-black leading-none text-black">
                    {slot.topText}
                  </span>
                  <span className="mt-0.5 text-[9px] font-semibold leading-none text-[#212529]">
                    {slot.bottomText}
                  </span>
                </button>
              ) : (
                <div
                  key={slotIdx}
                  className={clsx(
                    'flex h-9 items-center justify-center text-xs text-[#6b7280]',
                    slotIdx === 0
                      ? 'border-r border-white bg-[#ffc3dc]/45'
                      : 'bg-[#b2d9ff]/45'
                  )}
                >
                  -
                </div>
              )
            )}

            {!tradeable && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/85 px-1 text-center text-[9px] font-black uppercase leading-tight tracking-wide text-[#ff3c3c]">
                {lockText}
              </div>
            )}
          </div>

          <div className="whitespace-nowrap px-1.5 text-right text-[9px] font-bold tracking-tighter text-[#343a40]">
            {getMarketLimitsLabel(market)}
          </div>
        </div>

        {isRowSelected && activeSelection && (
          <div className="min-[921px]:hidden">
            <InlineBetslip selection={activeSelection} onClose={onClearSelection} />
          </div>
        )}
      </div>
    );
  }

  // Multi-runner (3+) decimal fancy inside EXTRA MARKET or special props
  const runners = market.runners.slice(0, 4);
  return (
    <div className="border-b border-[#e5e7eb] bg-white px-2.5 py-1.5 last:border-b-0">
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="truncate text-[11px] font-bold text-[#212529]" title={market.name}>
          {market.name}
        </span>
        <span className="shrink-0 whitespace-nowrap text-[9px] font-semibold tracking-tighter text-[#6b7280]">
          {getMarketLimitsLabel(market)}
        </span>
      </div>
      <div className="relative grid grid-cols-2 gap-1">
        {runners.map((r) => {
          const bCell = r.back[0];
          const runnerOk = tradeable && (!r.status || r.status === 'OPEN') && Boolean(bCell);
          const label = `${market.name} - ${r.name}`;
          return (
            <button
              key={r.id}
              type="button"
              disabled={!runnerOk || !bCell}
              onClick={() =>
                bCell &&
                onPickCell({
                  matchId,
                  matchTitle,
                  marketLabel: label,
                  type: 'back',
                  odds: Math.round(bCell.price * 100) / 100,
                  marketId: market.id,
                  marketName: market.name,
                  marketType: 'fancy',
                  format: 'decimal',
                  runnerId: r.id,
                  selectionName: r.name,
                })
              }
              className={clsx(
                'flex items-center justify-between rounded-sm px-2 py-1 text-[11px] font-bold transition',
                runnerOk
                  ? 'bg-[#A7D8FD] text-black hover:bg-[#72BBEF]'
                  : 'bg-[#e5e7eb] text-[#4b5563]',
                isSelected(matchId, label, 'back') && 'ring-2 ring-inset ring-[#0f2462]'
              )}
            >
              <span className="truncate">{r.name}</span>
              <span className="font-black text-[#0f2462]">
                {bCell ? bCell.price.toFixed(2) : '-'}
              </span>
            </button>
          );
        })}
        {!tradeable && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/85 text-[10px] font-black uppercase tracking-wide text-[#ff3c3c]">
            {lockText}
          </div>
        )}
      </div>
      {isRowSelected && activeSelection && (
        <div className="mt-1.5 min-[921px]:hidden">
          <InlineBetslip selection={activeSelection} onClose={onClearSelection} />
        </div>
      )}
    </div>
  );
}

/** Separate full-width 0-9 Last Digit / Lambi Decimal Card matching Screenshots 1, 2 & 4. */
export function LastDigitCard({
  market,
  matchId,
  matchTitle,
  activeSelection,
  isSelected,
  isStarred,
  onToggleStar,
  onPickCell,
  onClearSelection,
  onShowRules,
}: {
  market: ExchangeMarket;
  matchId: string;
  matchTitle: string;
  activeSelection: BetSelection | undefined;
  isSelected: (matchId: string, label: string, type: 'back' | 'lay') => boolean;
  isStarred?: boolean;
  onToggleStar?: () => void;
  onPickCell: (sel: Omit<BetSelection, 'id' | 'stake'>) => void;
  onClearSelection: () => void;
  onShowRules: () => void;
}) {
  const tradeable = isMarketTradeable(market);
  const lockText = getLockLabel(market);
  const isCardSelected =
    activeSelection &&
    activeSelection.matchId === matchId &&
    activeSelection.marketId === market.id;

  return (
    <div className="overflow-hidden border border-[#dee2e6] bg-white">
      <div className="flex items-center justify-between bg-[#0f2462] px-3 py-1.5 text-white">
        <div className="flex min-w-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleStar}
            className={clsx(
              'shrink-0 transition',
              isStarred ? 'text-[#fab418]' : 'text-white/85 hover:text-[#fab418]'
            )}
            title="Favourite market"
          >
            <Star className={clsx('h-3.5 w-3.5', isStarred && 'fill-current')} />
          </button>
          <span className="truncate text-xs font-bold tracking-wide">{market.name}</span>
        </div>
        <button
          type="button"
          onClick={onShowRules}
          aria-label="Market rules"
          className="shrink-0 rounded-full text-white/95 hover:text-[#fab418]"
        >
          <Info className="h-4 w-4" />
        </button>
      </div>

      {/* Subheader: MIN:100 MAX:50K left | BACK right */}
      <div className="grid grid-cols-[1fr_92px] items-center border-b border-[#dee2e6] bg-[#f8f9fa] px-2.5 py-1 text-[10px] font-bold text-[#212529]">
        <span>{getMarketLimitsLabel(market)}</span>
        <span className="text-center font-black uppercase">BACK</span>
      </div>

      <div className="divide-y divide-[#e5e7eb]">
        {market.runners.map((runner, idx) => {
          const bCell = runner.back[0];
          const runnerOk = tradeable && (!runner.status || runner.status === 'OPEN');
          const displayLabel = formatDigitRunnerName(runner.name);
          const runnerLabel = `${market.name} - ${runner.name}`;
          const rowBg = idx % 2 === 0 ? 'bg-white' : 'bg-[#f4f5f7]';

          return (
            <div key={runner.id}>
              <div className={clsx('grid grid-cols-[1fr_92px] items-center', rowBg)}>
                <div className="truncate px-2.5 py-1.5 text-[11px] font-bold text-[#212529]">
                  {displayLabel}
                </div>
                <div className="relative">
                  {bCell ? (
                    <button
                      type="button"
                      disabled={!runnerOk}
                      onClick={() =>
                        onPickCell({
                          matchId,
                          matchTitle,
                          marketLabel: runnerLabel,
                          type: 'back',
                          odds: Math.round(bCell.price * 100) / 100,
                          marketId: market.id,
                          marketName: market.name,
                          marketType: 'fancy',
                          format: 'decimal',
                          runnerId: runner.id,
                          selectionName: runner.name,
                        })
                      }
                      className={clsx(
                        'flex h-8 w-full flex-col items-center justify-center bg-[#A7D8FD] hover:bg-[#72BBEF]',
                        isSelected(matchId, runnerLabel, 'back') && 'ring-2 ring-inset ring-[#0f2462]'
                      )}
                    >
                      <span className="text-[12px] font-black leading-none text-black">
                        {bCell.price.toFixed(2)}
                      </span>
                      <span className="mt-0.5 text-[9px] font-semibold leading-none text-[#212529]">
                        {formatLiquidity(bCell.size)}
                      </span>
                    </button>
                  ) : (
                    <div className="flex h-8 items-center justify-center bg-[#b2d9ff]/40 text-xs text-[#6b7280]">
                      -
                    </div>
                  )}
                  {!runnerOk && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/80 text-[9px] font-black uppercase text-[#ff3c3c]">
                      {lockText}
                    </div>
                  )}
                </div>
              </div>
              {isCardSelected && activeSelection?.runnerId === runner.id && (
                <div className="min-[921px]:hidden">
                  <InlineBetslip selection={activeSelection} onClose={onClearSelection} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Full Fancy Exchange Grid: optional `LINE` spotlight -> split `FANCY` / `PREMIUM NEW`
 * tab bar -> `All | SESSIONS | ODD/EVEN | W/P MARKET | EXTRA MARKET | METER` strip
 * -> 2-column side-by-side Category Cards -> Full-width Last Digit Cards below.
 */
export function FancyMarketsGrid({
  matchId,
  matchTitle,
  groups,
  sectionMode,
  onChangeSectionMode,
  activeCategory,
  onChangeCategory,
  activeSelection,
  isSelected,
  placedBets,
  onPickCell,
  onClearSelection,
  onShowRules,
  premiumContent,
  isStarred,
  onToggleStar,
}: FancyMarketsGridProps) {
  const placedMarketNames = useMemo(
    () => new Set(placedBets.filter((b) => b.status === 'open').map((b) => b.marketLabel)),
    [placedBets]
  );

  const categoriesToRender: FancyCategory[] = useMemo(() => {
    if (activeCategory === 'All') {
      return groups.presentCategories;
    }
    return FANCY_CATEGORIES.includes(activeCategory as FancyCategory)
      ? [activeCategory as FancyCategory]
      : groups.presentCategories;
  }, [activeCategory, groups.presentCategories]);

  return (
    <div className="space-y-2">
      {/* Optional Top LINE Spotlight Card */}
      {groups.lineSpotlight && (
        <div className="overflow-hidden border border-[#dee2e6] bg-white">
          <div className="flex items-center justify-between bg-[#0f2462] px-3 py-1.5 text-xs font-bold uppercase text-white">
            <span>LINE</span>
            <button
              type="button"
              onClick={onShowRules}
              aria-label="Line market rules"
              className="text-white/90 hover:text-[#fab418]"
            >
              <Info className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className={clsx(FANCY_ROW_GRID, 'border-b border-[#dee2e6] bg-white text-[11px] font-bold text-[#212529]')}>
            <span className="px-2.5 py-1">Market</span>
            <div className="grid grid-cols-2 text-center">
              <span className="border-r border-white bg-[#F9C9D4] py-1">No</span>
              <span className="bg-[#A7D8FD] py-1">Yes</span>
            </div>
            <span className="px-1.5 py-1 text-right text-[10px]">LIMITS</span>
          </div>
          <FancyMarketRow
            market={groups.lineSpotlight}
            matchId={matchId}
            matchTitle={matchTitle}
            activeSelection={activeSelection}
            isSelected={isSelected}
            hasPlacedBook={placedMarketNames.has(groups.lineSpotlight.name)}
            onPickCell={onPickCell}
            onClearSelection={onClearSelection}
          />
        </div>
      )}

      {/* Split Header Bar: FANCY (#fab418) | PREMIUM NEW (#0f2462) + Subcategory Tabs */}
      <div className="overflow-hidden border border-[#dee2e6] bg-white">
        <div className="grid grid-cols-2 bg-[#0f2462] p-0.5">
          <button
            type="button"
            onClick={() => onChangeSectionMode('fancy')}
            className={clsx(
              'py-2 text-xs font-black uppercase tracking-wider transition',
              sectionMode === 'fancy'
                ? 'bg-[#fab418] text-[#0f2462]'
                : 'bg-[#0f2462] text-white hover:bg-white/10'
            )}
          >
            FANCY
          </button>
          <button
            type="button"
            onClick={() => onChangeSectionMode('premium')}
            className={clsx(
              'flex items-center justify-center gap-1.5 py-2 text-xs font-black uppercase tracking-wider transition',
              sectionMode === 'premium'
                ? 'bg-[#fab418] text-[#0f2462]'
                : 'bg-[#0f2462] text-white hover:bg-white/10'
            )}
          >
            <span>PREMIUM</span>
            <span className="rounded bg-white px-1 py-0.5 text-[8px] font-black leading-none text-[#dc2626]">
              NEW
            </span>
          </button>
        </div>

        {sectionMode === 'fancy' ? (
          <>
            {/* Subcategory Filter Bar: All | SESSIONS | ODD/EVEN | W/P MARKET | EXTRA MARKET | METER */}
            <div className="flex flex-wrap gap-1.5 bg-[#0f2462] px-2 pb-2 pt-1.5">
              {['All', ...FANCY_CATEGORIES].map((cat) => {
                const active = activeCategory === cat;
                const count =
                  cat === 'All'
                    ? groups.allCategorized.length
                    : groups.grouped[cat as FancyCategory].length;

                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => onChangeCategory(cat)}
                    className={clsx(
                      'rounded-sm border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide transition',
                      active
                        ? 'border-[#fab418] bg-[#fab418] text-[#0f2462]'
                        : count > 0
                          ? 'border-white/40 bg-[#0f2462] text-white hover:border-[#fab418] hover:text-[#fab418]'
                          : 'border-white/20 bg-[#0f2462] text-white/50 hover:border-white/40'
                    )}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* 2-Column Side-by-Side Subcategory Boxes */}
            <div className="bg-white p-2">
              {categoriesToRender.length > 0 &&
              categoriesToRender.some((c) => groups.grouped[c].length > 0) ? (
                <div
                  className={clsx(
                    'grid gap-2',
                    activeCategory === 'All'
                      ? 'grid-cols-1 min-[921px]:grid-cols-2 items-start'
                      : 'grid-cols-1'
                  )}
                >
                  {categoriesToRender.map((cat) => {
                    const list = groups.grouped[cat];
                    if (list.length === 0) {
                      return activeCategory !== 'All' ? (
                        <div
                          key={cat}
                          className="border border-[#dee2e6] p-6 text-center text-xs text-[#6b7280]"
                        >
                          No {cat} markets available for this match right now.
                        </div>
                      ) : null;
                    }

                    const isPureOddEven = list.every((fm) => isOddEvenDecimalMarket(fm));
                    const hasBinaryColumns =
                      isPureOddEven ||
                      list.some((fm) => fm.format !== 'decimal' || Boolean(findYesNoRunners(fm)));

                    return (
                      <div key={cat} className="overflow-hidden border border-[#dee2e6] bg-white">
                        <div className="flex items-center justify-between bg-[#0f2462] px-2.5 py-1.5 text-white">
                          <span className="text-[11px] font-bold uppercase tracking-wide">
                            {cat}
                          </span>
                          <button
                            type="button"
                            onClick={onShowRules}
                            aria-label={`${cat} rules`}
                            className="rounded-full text-white/90 hover:text-[#fab418]"
                          >
                            <Info className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {hasBinaryColumns && (
                          <div className={clsx(FANCY_ROW_GRID, 'border-b border-[#dee2e6] bg-[#f8f9fa] text-[11px] font-bold text-[#212529]')}>
                            <span />
                            <div className="grid grid-cols-2 border-l border-white text-center">
                              {isPureOddEven ? (
                                <>
                                  <span className="border-r border-white bg-[#A7D8FD]/85 py-1">Odd</span>
                                  <span className="bg-[#A7D8FD]/85 py-1">Even</span>
                                </>
                              ) : (
                                <>
                                  <span className="border-r border-white bg-[#FAA9BA]/85 py-1">No</span>
                                  <span className="bg-[#72BBEF]/85 py-1">Yes</span>
                                </>
                              )}
                            </div>
                            <span />
                          </div>
                        )}

                        <div>
                          {list.map((fm) => (
                            <FancyMarketRow
                              key={fm.id}
                              market={fm}
                              matchId={matchId}
                              matchTitle={matchTitle}
                              activeSelection={activeSelection}
                              isSelected={isSelected}
                              hasPlacedBook={placedMarketNames.has(fm.name)}
                              onPickCell={onPickCell}
                              onClearSelection={onClearSelection}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-5 text-center text-xs text-[#6b7280]">
                  No open Fancy markets in this section right now.
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="bg-white p-2">{premiumContent}</div>
        )}
      </div>

      {/* Standalone Full-Width 0-9 Last Digit Cards below 2-col Fancy Grid */}
      {sectionMode === 'fancy' &&
        groups.lastDigitMarkets.map((digitMarket) => (
          <LastDigitCard
            key={digitMarket.id}
            market={digitMarket}
            matchId={matchId}
            matchTitle={matchTitle}
            activeSelection={activeSelection}
            isSelected={isSelected}
            isStarred={isStarred}
            onToggleStar={onToggleStar}
            onPickCell={onPickCell}
            onClearSelection={onClearSelection}
            onShowRules={onShowRules}
          />
        ))}
    </div>
  );
}
