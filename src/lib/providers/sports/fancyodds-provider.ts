import { getServerEnv } from '@/lib/env';
import type {
  ExchangeMarket,
  ExchangeMarketResult,
  ExchangePriceCell,
  ExchangeRunner,
  MarketGroup,
  Match,
  Sport,
} from '@/types';
import {
  fetchJsonIPv4,
  openFancyOddsSseStream,
  RequestPacer,
  type SseConnectionHandle,
  type SseFrame,
} from './fancyodds-http';
import {
  findPrimaryMatchOddsMarket,
  getSportMeta,
  isMarketTradeable,
  orderMatchOddsRunners,
  splitEventTeams,
  toApiSportId,
  toAppSportId,
  toPrimaryMarketGroups,
} from './odds-math';
import type { MatchFilter, OddsTick, SportsDataProvider } from './types';

// ── Raw Fancy Odds API Wire Shapes ──────────────────────────────────────────

interface ApiCompetition {
  id: string;
  name: string;
}

interface ApiEventSummary {
  id: string;
  name: string;
  sport: string;
  competition?: ApiCompetition;
  start?: string | null;
  state: 'upcoming' | 'inplay' | string;
  inplay: boolean;
  updatedAt?: number;
  marketCount?: number;
  markets?: ApiMarket[];
}

interface ApiMarket {
  id: string;
  name: string;
  type: 'match_odds' | 'bookmaker' | 'fancy' | string;
  format: 'decimal' | 'rate' | 'line' | 'range' | string;
  status: 'OPEN' | 'SUSPENDED' | 'BALL_RUNNING' | 'CLOSED' | string;
  inplay?: boolean;
  updatedAt?: number;
  stale?: boolean;
  runners: ApiRunner[];
}

interface ApiRunner {
  id: string;
  name: string;
  status?: string;
  back?: ExchangePriceCell[];
  lay?: ExchangePriceCell[];
}

interface ApiMeResponse {
  client?: string;
  sports?: string[];
  limits?: {
    delayMs?: number;
    maxEventsPerStream?: number;
    maxStreams?: number;
    minPollMs?: number;
    ratePerSec?: number;
  };
}

interface ApiSportItem {
  id?: string;
  slug?: string;
  name?: string;
  sport?: string;
  count?: number;
  eventCount?: number;
  events?: number;
  inplay?: number;
  upcoming?: number;
}

interface ApiOddsResponse {
  events?: ApiEventSummary[];
  missing?: string[];
  next?: string;
}

interface ApiMarketResultItem {
  market: { id: string; name: string; type: string };
  event?: { id: string; name: string; start?: string };
  status: 'SETTLED' | 'VOIDED' | 'PENDING';
  winner?: { id: string; name: string };
  result?: number;
  settledAt?: string;
  seq?: number;
  corrected?: boolean;
}

export interface FancyResultEntry {
  seq: number;
  action: 'SETTLED' | 'CORRECTED' | 'VOIDED' | 'UNSETTLED';
  sport: string;
  event: { id: string; name: string; start?: string };
  market: { id: string; name: string; type: string };
  winner?: { id: string; name: string };
  result?: number;
  settledAt?: string;
  at: string;
}

// ── Internal Cache Records ──────────────────────────────────────────────────

interface CachedEventRecord {
  summary: ApiEventSummary;
  markets: ExchangeMarket[];
  marketsFetchedAt: number;
  resultsFetchedAt: number;
  settledMarkets: ExchangeMarketResult[];
}

interface Subscriber {
  id: number;
  matchId: string | null;
  onTick: (tick: OddsTick) => void;
}

export type ResultEntryListener = (entry: FancyResultEntry) => void;

const LIMITS_TTL_MS = 5 * 60_000;
const CATALOGUE_TTL_MS = 25_000;
const ODDS_REFRESH_TTL_MS = 20_000;
const MATCH_DETAIL_TTL_MS = 10_000;
const RESULTS_TTL_MS = 20_000;
const WATCHDOG_TIMEOUT_MS = 45_000;
const STREAM_IDLE_CLOSE_MS = 25_000;
const MAX_ODDS_BATCH = 45;

function normalizeMarket(raw: ApiMarket): ExchangeMarket {
  const format =
    raw.format === 'rate' || raw.format === 'line' || raw.format === 'range'
      ? raw.format
      : 'decimal';
  const type =
    raw.type === 'bookmaker' || raw.type === 'fancy' ? raw.type : 'match_odds';
  const status =
    raw.status === 'SUSPENDED' || raw.status === 'BALL_RUNNING' || raw.status === 'CLOSED'
      ? raw.status
      : 'OPEN';

  const runners: ExchangeRunner[] = (raw.runners || []).map((r) => ({
    id: r.id,
    name: r.name,
    status: r.status,
    back: Array.isArray(r.back) ? r.back : [],
    lay: Array.isArray(r.lay) ? r.lay : [],
  }));

  return {
    id: raw.id,
    name: raw.name,
    type,
    format,
    status,
    inplay: raw.inplay,
    updatedAt: raw.updatedAt,
    stale: Boolean(raw.stale),
    runners,
  };
}

function normalizeMarketResult(raw: ApiMarketResultItem): ExchangeMarketResult {
  return {
    marketId: raw.market.id,
    marketName: raw.market.name,
    marketType: raw.market.type,
    status: raw.status,
    winner: raw.winner,
    result: raw.result,
    settledAt: raw.settledAt,
    seq: raw.seq,
    corrected: Boolean(raw.corrected),
  };
}

function toAppMatch(record: CachedEventRecord, includeDetails: boolean): Match {
  const { summary, markets, settledMarkets } = record;
  const { teamA, teamB } = splitEventTeams(summary.name);
  const sportId = toAppSportId(summary.sport);
  const isLive = Boolean(summary.inplay || summary.state === 'inplay');
  const primaryGroups = toPrimaryMarketGroups(markets, teamA, teamB);

  const match: Match = {
    id: summary.id,
    sportId,
    league: summary.competition?.name || getSportMeta(sportId).name,
    teamA,
    teamB,
    isLive,
    startTime: summary.start || new Date().toISOString(),
    markets: primaryGroups,
    marketCount: summary.marketCount ?? markets.length,
  };

  if (includeDetails) {
    match.exchangeMarkets = markets;
    match.settledMarkets = settledMarkets;
  }

  return match;
}

/**
 * Shared singleton manager per `(baseUrl, apiKey)` so Next.js API routes and SSR
 * share one rate-paced cache and ONE upstream `/v1/stream` connection across all users.
 */
class FancyOddsBookManager {
  private pacer = new RequestPacer(550);

  private limits = {
    maxStreams: 1,
    maxEventsPerStream: 5,
    ratePerSec: 2,
    minPollMs: 1000,
    sports: ['cricket', 'soccer', 'tennis'] as string[],
    fetchedAt: 0,
  };

  private sportsCache: { items: Sport[]; etag?: string; fetchedAt: number } = {
    items: [],
    fetchedAt: 0,
  };

  private catalogueFetch = {
    etag: undefined as string | undefined,
    fetchedAt: 0,
    inflight: null as Promise<void> | null,
  };

  private events = new Map<string, CachedEventRecord>();
  private previousPrimary = new Map<string, MarketGroup[]>();
  private changesCursor: string | null = null;

  // Subscriber & Upstream SSE state
  private subscribers = new Map<number, Subscriber>();
  private nextSubId = 1;
  private resultListeners = new Set<ResultEntryListener>();

  private sseHandle: SseConnectionHandle | null = null;
  private sseSubscribedIds: string[] = [];
  private lastEventId: string | undefined;
  private lastActivityAt = 0;
  private sseBackoffUntil = 0;
  private sseRetryAttempt = 0;
  private sseFatalStopped = false;
  private watchdogTimer: ReturnType<typeof setInterval> | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private idleCloseTimer: ReturnType<typeof setTimeout> | null = null;
  private retargetTimer: ReturnType<typeof setTimeout> | null = null;
  private changesPollTimer: ReturnType<typeof setInterval> | null = null;

  constructor(
    public readonly baseUrl: string,
    public readonly apiKey: string
  ) {}

  registerResultListener(listener: ResultEntryListener): () => void {
    this.resultListeners.add(listener);
    return () => {
      this.resultListeners.delete(listener);
    };
  }

  private async getJson<T>(pathAndQuery: string, etag?: string) {
    return this.pacer.schedule(() =>
      fetchJsonIPv4<T>(this.baseUrl, pathAndQuery, this.apiKey, { etag })
    );
  }

  async ensureLimits(): Promise<void> {
    if (Date.now() - this.limits.fetchedAt < LIMITS_TTL_MS) return;
    try {
      const res = await this.getJson<ApiMeResponse>('/v1/me');
      if (res.status === 200 && res.data) {
        const lim = res.data.limits;
        this.limits = {
          maxStreams: lim?.maxStreams ?? 1,
          maxEventsPerStream: lim?.maxEventsPerStream ?? 5,
          ratePerSec: lim?.ratePerSec ?? 2,
          minPollMs: lim?.minPollMs ?? 1000,
          sports: res.data.sports || ['cricket', 'soccer', 'tennis'],
          fetchedAt: Date.now(),
        };
        if (lim?.ratePerSec && lim.ratePerSec > 0) {
          this.pacer.setMinSpacing(Math.max(150, Math.ceil(1000 / lim.ratePerSec) + 60));
        }
      }
    } catch {
      // Keep defaults on transient network error
    }
  }

  private upsertEventSummary(raw: ApiEventSummary, fullMarkets?: ExchangeMarket[]) {
    const existing = this.events.get(raw.id);
    const normalizedMarkets = fullMarkets
      ? fullMarkets
      : Array.isArray(raw.markets)
        ? raw.markets.map(normalizeMarket)
        : existing?.markets || [];

    const record: CachedEventRecord = {
      summary: {
        ...existing?.summary,
        ...raw,
      },
      markets: normalizedMarkets,
      marketsFetchedAt:
        fullMarkets || Array.isArray(raw.markets)
          ? Date.now()
          : existing?.marketsFetchedAt || 0,
      resultsFetchedAt: existing?.resultsFetchedAt || 0,
      settledMarkets: existing?.settledMarkets || [],
    };
    this.events.set(raw.id, record);
    return record;
  }

  async ensureCatalogue(force = false): Promise<void> {
    if (!force && Date.now() - this.catalogueFetch.fetchedAt < CATALOGUE_TTL_MS && this.events.size > 0) {
      return;
    }
    if (this.catalogueFetch.inflight) {
      return this.catalogueFetch.inflight;
    }

    this.catalogueFetch.inflight = (async () => {
      try {
        await this.ensureLimits();
        const res = await this.getJson<{ events?: ApiEventSummary[] }>(
          '/v1/events',
          force ? undefined : this.catalogueFetch.etag
        );
        if (res.notModified) {
          this.catalogueFetch.fetchedAt = Date.now();
          return;
        }
        if (res.status === 200 && res.data?.events) {
          const seen = new Set<string>();
          for (const ev of res.data.events) {
            seen.add(ev.id);
            this.upsertEventSummary(ev);
          }
          // Prune vanished catalogue entries that aren't open on stream
          for (const existingId of this.events.keys()) {
            if (!seen.has(existingId)) {
              this.events.delete(existingId);
            }
          }
          this.catalogueFetch.etag = res.etag;
          this.catalogueFetch.fetchedAt = Date.now();
        }
      } finally {
        this.catalogueFetch.inflight = null;
      }
    })();

    return this.catalogueFetch.inflight;
  }

  private async hydrateLobbyOdds(targetEvents: CachedEventRecord[]): Promise<void> {
    const now = Date.now();
    const staleIds = targetEvents
      .filter(
        (rec) =>
          (rec.summary.marketCount === undefined || rec.summary.marketCount > 0) &&
          (rec.markets.length === 0 || now - rec.marketsFetchedAt > ODDS_REFRESH_TTL_MS)
      )
      .slice(0, MAX_ODDS_BATCH * 2)
      .map((rec) => rec.summary.id);

    if (staleIds.length === 0) return;

    // Fetch up to 2 chunks (90 events) so Cricket, Football live & early upcoming cards show real odds
    const chunks: string[][] = [];
    for (let i = 0; i < staleIds.length; i += MAX_ODDS_BATCH) {
      chunks.push(staleIds.slice(i, i + MAX_ODDS_BATCH));
    }

    for (const chunkIds of chunks) {
      try {
        const eventsParam = chunkIds.map(encodeURIComponent).join(',');
        const res = await this.getJson<ApiOddsResponse>(`/v1/odds?events=${eventsParam}`);
        if (res.status === 200 && res.data) {
          if (res.data.next) {
            this.changesCursor = res.data.next;
          }
          for (const ev of res.data.events || []) {
            const markets = (ev.markets || []).map(normalizeMarket);
            this.upsertEventSummary(ev, markets);
            const { teamA, teamB } = splitEventTeams(ev.name);
            this.previousPrimary.set(ev.id, toPrimaryMarketGroups(markets, teamA, teamB));
          }
          for (const id of res.data.missing || []) {
            const rec = this.events.get(id);
            if (rec) rec.marketsFetchedAt = Date.now();
          }
        }
      } catch {
        // Allow UI to render match list even if odds fetch temporarily fails
      }
    }
  }

  async listSports(): Promise<Sport[]> {
    if (Date.now() - this.sportsCache.fetchedAt < CATALOGUE_TTL_MS && this.sportsCache.items.length > 0) {
      return this.sportsCache.items;
    }

    // Also keep catalogue warm so counts match real events
    const [sportsRes] = await Promise.all([
      this.getJson<{ sports?: Array<ApiSportItem | string> } | Array<ApiSportItem | string>>(
        '/v1/sports',
        this.sportsCache.etag
      ),
      this.ensureCatalogue(),
    ]);

    if (sportsRes.notModified && this.sportsCache.items.length > 0) {
      this.sportsCache.fetchedAt = Date.now();
      return this.sportsCache.items;
    }

    const counts = new Map<string, number>();
    for (const rec of this.events.values()) {
      const appId = toAppSportId(rec.summary.sport);
      counts.set(appId, (counts.get(appId) || 0) + 1);
    }

    const rawList = Array.isArray(sportsRes.data)
      ? sportsRes.data
      : sportsRes.data?.sports || this.limits.sports;

    const seen = new Set<string>();
    const items: Sport[] = [];
    for (const entry of rawList) {
      const rawSlug =
        typeof entry === 'string'
          ? entry
          : entry.sport || entry.id || entry.slug || entry.name || '';
      if (!rawSlug) continue;
      const appId = toAppSportId(rawSlug);
      if (seen.has(appId)) continue;
      seen.add(appId);
      const meta = getSportMeta(appId, typeof entry === 'string' ? undefined : entry.name);
      const apiCount =
        typeof entry === 'string'
          ? undefined
          : entry.events ?? entry.eventCount ?? entry.count;
      items.push({
        id: appId,
        name: meta.name,
        icon: meta.icon,
        count: counts.get(appId) ?? apiCount ?? 0,
      });
    }

    if (items.length > 0) {
      this.sportsCache = { items, etag: sportsRes.etag, fetchedAt: Date.now() };
    }
    return this.sportsCache.items;
  }

  async listMatches(filter?: MatchFilter): Promise<Match[]> {
    await this.ensureCatalogue();

    let records = Array.from(this.events.values());

    if (filter?.sportId && filter.sportId !== 'all') {
      const targetAppId = toAppSportId(filter.sportId);
      records = records.filter((r) => toAppSportId(r.summary.sport) === targetAppId);
    }

    if (filter?.live) {
      records = records.filter((r) => Boolean(r.summary.inplay || r.summary.state === 'inplay'));
    }

    // Live first, then upcoming chronologically
    records.sort((a, b) => {
      const aLive = a.summary.inplay || a.summary.state === 'inplay' ? 1 : 0;
      const bLive = b.summary.inplay || b.summary.state === 'inplay' ? 1 : 0;
      if (aLive !== bLive) return bLive - aLive;
      const aTime = a.summary.start ? Date.parse(a.summary.start) : Number.MAX_SAFE_INTEGER;
      const bTime = b.summary.start ? Date.parse(b.summary.start) : Number.MAX_SAFE_INTEGER;
      return aTime - bTime;
    });

    if (filter?.limit && filter.limit > 0) {
      records = records.slice(0, filter.limit);
    }

    // Hydrate top batches' primary odds in up to 2 /v1/odds calls
    await this.hydrateLobbyOdds(records);

    return records.map((rec) => toAppMatch(this.events.get(rec.summary.id) || rec, false));
  }

  async getMatch(id: string): Promise<Match | null> {
    if (!id) return null;
    await this.ensureLimits();

    const now = Date.now();
    let existing = this.events.get(id);
    const streamedLive = Boolean(this.sseHandle && this.sseSubscribedIds.includes(id));

    const needsEventFetch =
      !existing ||
      existing.markets.length === 0 ||
      (!streamedLive && now - existing.marketsFetchedAt > MATCH_DETAIL_TTL_MS);

    if (needsEventFetch) {
      try {
        const res = await this.getJson<ApiEventSummary | { event: ApiEventSummary }>(
          `/v1/events/${encodeURIComponent(id)}`
        );
        if (res.status === 200 && res.data) {
          const evObj = 'event' in res.data && res.data.event ? res.data.event : (res.data as ApiEventSummary);
          const markets = (evObj.markets || []).map(normalizeMarket);
          existing = this.upsertEventSummary(evObj, markets);
          const { teamA, teamB } = splitEventTeams(evObj.name);
          this.previousPrimary.set(id, toPrimaryMarketGroups(markets, teamA, teamB));
        } else if (res.status === 404) {
          return null;
        }
      } catch {
        if (!existing) return null;
      }
    }

    if (!existing) return null;

    // Fetch settled market results for this event cleanly (cached 20s)
    if (now - existing.resultsFetchedAt > RESULTS_TTL_MS) {
      try {
        const res = await this.getJson<{ markets?: ApiMarketResultItem[] }>(
          `/v1/events/${encodeURIComponent(id)}/results`
        );
        if (res.status === 200 && res.data?.markets) {
          existing.settledMarkets = res.data.markets.map(normalizeMarketResult);
          existing.resultsFetchedAt = Date.now();
        }
      } catch {
        // Non-fatal: still return match markets
      }
    }

    return toAppMatch(existing, true);
  }

  async fetchRecentResults(sinceSeq = 0, limit = 100): Promise<FancyResultEntry[]> {
    const res = await this.getJson<{ results?: FancyResultEntry[] }>(
      `/v1/results?since=${sinceSeq}&limit=${limit}`
    );
    if (res.status === 200 && Array.isArray(res.data?.results)) {
      return res.data.results;
    }
    return [];
  }

  // ── Shared Single Upstream SSE Multiplexer ────────────────────────────────

  streamOdds(matchId: string | null, onTick: (tick: OddsTick) => void): () => void {
    const subId = this.nextSubId++;
    const normalizedMatchId = matchId && matchId !== 'all' ? matchId : null;
    this.subscribers.set(subId, { id: subId, matchId: normalizedMatchId, onTick });

    if (this.idleCloseTimer) {
      clearTimeout(this.idleCloseTimer);
      this.idleCloseTimer = null;
    }

    onTick({
      type: 'connected',
      provider: 'api',
      matchId: normalizedMatchId || 'lobby',
      timestamp: Date.now(),
    });

    // Send cached state immediately to this subscriber
    if (normalizedMatchId) {
      const rec = this.events.get(normalizedMatchId);
      if (rec) {
        const { teamA, teamB } = splitEventTeams(rec.summary.name);
        const primary = toPrimaryMarketGroups(rec.markets, teamA, teamB);
        primary.forEach((mg, idx) => {
          onTick({
            type: 'odds_tick',
            provider: 'api',
            matchId: normalizedMatchId,
            marketIndex: idx,
            marketLabel: mg.label,
            backOdds: mg.back.odds,
            layOdds: mg.lay.odds,
            backStake: mg.back.stake,
            layStake: mg.lay.stake,
            suspended: mg.back.suspended && mg.lay.suspended,
            timestamp: Date.now(),
          });
        });
        for (const m of rec.markets) {
          onTick({
            type: 'market_update',
            provider: 'api',
            matchId: normalizedMatchId,
            market: m,
            timestamp: Date.now(),
          });
        }
      }
    }

    this.scheduleStreamSync();

    return () => {
      this.subscribers.delete(subId);
      if (this.subscribers.size === 0) {
        this.scheduleIdleClose();
      } else {
        this.scheduleStreamSync();
      }
    };
  }

  private scheduleIdleClose() {
    if (this.idleCloseTimer) clearTimeout(this.idleCloseTimer);
    this.idleCloseTimer = setTimeout(() => {
      if (this.subscribers.size === 0) {
        this.stopUpstreamStream();
      }
    }, STREAM_IDLE_CLOSE_MS);
  }

  private scheduleStreamSync() {
    if (this.sseFatalStopped) return;
    if (this.retargetTimer) clearTimeout(this.retargetTimer);
    this.retargetTimer = setTimeout(() => {
      void this.syncUpstreamStream();
    }, 250);
  }

  private computeDesiredStreamEvents(): string[] | 'all' {
    if (this.limits.maxEventsPerStream === 0) {
      return 'all';
    }
    const maxCount = Math.max(1, this.limits.maxEventsPerStream);
    const chosen: string[] = [];
    const seen = new Set<string>();

    const add = (id: string | null) => {
      if (!id || seen.has(id) || chosen.length >= maxCount) return;
      seen.add(id);
      chosen.push(id);
    };

    // 1. Prioritize explicitly subscribed Match Detail pages
    for (const sub of this.subscribers.values()) {
      add(sub.matchId);
    }

    // 2. Fill remaining slots with live inplay matches (cricket first, then soccer, tennis)
    const live = Array.from(this.events.values()).filter(
      (r) => r.summary.inplay || r.summary.state === 'inplay'
    );
    live.sort((a, b) => {
      const rank = (s: string) => {
        const app = toAppSportId(s);
        if (app === 'cricket') return 0;
        if (app === 'football') return 1;
        return 2;
      };
      return rank(a.summary.sport) - rank(b.summary.sport);
    });

    for (const r of live) {
      add(r.summary.id);
    }

    // 3. If nothing inplay yet, take top upcoming events
    if (chosen.length === 0) {
      for (const r of this.events.values()) {
        add(r.summary.id);
      }
    }

    return chosen;
  }

  private async syncUpstreamStream(): Promise<void> {
    if (this.subscribers.size === 0 || this.sseFatalStopped) return;
    if (Date.now() < this.sseBackoffUntil) return;

    await this.ensureLimits();
    if (this.events.size === 0) {
      await this.ensureCatalogue();
    }

    const desired = this.computeDesiredStreamEvents();
    if (desired !== 'all' && desired.length === 0) return;

    const desiredKey = desired === 'all' ? ['__ALL__'] : [...desired].sort();
    const currentKey = [...this.sseSubscribedIds].sort();
    const isSameSet =
      desiredKey.length === currentKey.length &&
      desiredKey.every((v, idx) => v === currentKey[idx]);

    if (this.sseHandle !== null && isSameSet) return;

    // Only keep `Last-Event-ID` when continuing same event set
    if (!isSameSet) {
      this.lastEventId = undefined;
    }

    this.stopUpstreamStream();
    this.sseSubscribedIds = desired === 'all' ? ['__ALL__'] : desired;

    const pathAndQuery =
      desired === 'all'
        ? '/v1/stream?events=all'
        : `/v1/stream?events=${desired.map(encodeURIComponent).join(',')}`;

    this.lastActivityAt = Date.now();
    this.startWatchdog();

    this.sseHandle = openFancyOddsSseStream({
      baseUrl: this.baseUrl,
      pathAndQuery,
      apiKey: this.apiKey,
      lastEventId: this.lastEventId,
      onOpen: () => {
        this.sseRetryAttempt = 0;
        this.lastActivityAt = Date.now();
        this.stopChangesFallback();
      },
      onHeartbeat: () => {
        this.lastActivityAt = Date.now();
      },
      onFrame: (frame) => {
        this.lastActivityAt = Date.now();
        this.handleSseFrame(frame);
      },
      onHttpError: (status, body, retryAfterMs) => {
        this.stopUpstreamStream();
        if (status === 401 || status === 403 || status === 400) {
          // Do not hammer on auth/config errors unless events change
          this.sseBackoffUntil = Date.now() + 30_000;
          if (status === 401 || status === 403) {
            this.sseFatalStopped = true;
          }
          console.error(`[FancyOdds SSE] HTTP ${status}: ${body}`);
          return;
        }
        this.scheduleReconnect(retryAfterMs);
        this.startChangesFallback();
      },
      onError: () => {
        this.stopUpstreamStream();
        this.scheduleReconnect();
        this.startChangesFallback();
      },
      onClose: () => {
        this.stopUpstreamStream();
        this.scheduleReconnect(1000);
      },
    });
  }

  private scheduleReconnect(explicitDelayMs?: number) {
    if (this.subscribers.size === 0 || this.sseFatalStopped) return;
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    const delay =
      explicitDelayMs ??
      Math.min(30_000, 1500 * Math.pow(2, Math.min(4, this.sseRetryAttempt++)));
    this.sseBackoffUntil = Date.now() + delay;
    this.reconnectTimer = setTimeout(() => {
      void this.syncUpstreamStream();
    }, delay);
  }

  private startWatchdog() {
    if (this.watchdogTimer) clearInterval(this.watchdogTimer);
    this.watchdogTimer = setInterval(() => {
      if (!this.sseHandle) return;
      if (Date.now() - this.lastActivityAt > WATCHDOG_TIMEOUT_MS) {
        this.stopUpstreamStream();
        this.scheduleReconnect(1000);
      }
    }, 10_000);
  }

  private startChangesFallback() {
    if (this.changesPollTimer || this.subscribers.size === 0) return;
    // Graceful fallback when upstream SSE is temporarily throttled (e.g. 429 too_many_streams)
    this.changesPollTimer = setInterval(() => {
      if (this.subscribers.size === 0 || this.sseHandle) {
        this.stopChangesFallback();
        return;
      }
      void this.pollChangesOnce();
    }, 12_000);
  }

  private stopChangesFallback() {
    if (this.changesPollTimer) {
      clearInterval(this.changesPollTimer);
      this.changesPollTimer = null;
    }
  }

  private async pollChangesOnce() {
    if (!this.changesCursor) {
      const targetIds = Array.from(this.events.values())
        .slice(0, MAX_ODDS_BATCH)
        .map((r) => r.summary.id);
      if (targetIds.length === 0) return;
      const res = await this.getJson<ApiOddsResponse>(
        `/v1/odds?events=${targetIds.map(encodeURIComponent).join(',')}`
      );
      if (res.status === 200 && res.data) {
        if (res.data.next) this.changesCursor = res.data.next;
        for (const ev of res.data.events || []) {
          this.handleSnapshotPayload(ev);
        }
      }
      return;
    }

    const res = await this.getJson<{
      changes?: Array<{ type: string; data: Record<string, unknown> }>;
      next?: string;
    }>(`/v1/changes?since=${encodeURIComponent(this.changesCursor)}`);

    if (res.status === 200 && res.data) {
      if (res.data.next) this.changesCursor = res.data.next;
      for (const ch of res.data.changes || []) {
        this.handleSseFrame({
          event: ch.type,
          data: JSON.stringify(ch.data),
        });
      }
    } else if (res.status === 410) {
      this.changesCursor = null;
    }
  }

  dispose() {
    this.sseFatalStopped = true;
    this.subscribers.clear();
    this.stopUpstreamStream();
    this.stopChangesFallback();
    if (this.idleCloseTimer) clearTimeout(this.idleCloseTimer);
    if (this.retargetTimer) clearTimeout(this.retargetTimer);
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
  }

  private stopUpstreamStream() {
    if (this.watchdogTimer) {
      clearInterval(this.watchdogTimer);
      this.watchdogTimer = null;
    }
    if (this.sseHandle) {
      this.sseHandle.close();
      this.sseHandle = null;
    }
  }

  private emitToSubscribers(matchId: string | null, tick: OddsTick) {
    for (const sub of this.subscribers.values()) {
      if (sub.matchId === null || sub.matchId === matchId) {
        try {
          sub.onTick(tick);
        } catch {
          // Ignore broken SSE response stream
        }
      }
    }
  }

  private emitPrimaryDiffs(eventId: string, markets: ExchangeMarket[], summary?: ApiEventSummary) {
    const rec = summary || this.events.get(eventId)?.summary;
    const { teamA, teamB } = splitEventTeams(rec?.name || '');
    const nextGroups = toPrimaryMarketGroups(markets, teamA, teamB);
    const prevGroups = this.previousPrimary.get(eventId) || [];

    nextGroups.forEach((mg, idx) => {
      const prev = prevGroups[idx];
      const backChanged = !prev || prev.back.odds !== mg.back.odds || prev.back.suspended !== mg.back.suspended;
      const layChanged = !prev || prev.lay.odds !== mg.lay.odds || prev.lay.suspended !== mg.lay.suspended;
      if (!backChanged && !layChanged) return;

      const direction =
        prev && mg.back.odds > 0 && prev.back.odds > 0
          ? mg.back.odds >= prev.back.odds
            ? 'up'
            : 'down'
          : undefined;

      this.emitToSubscribers(eventId, {
        type: 'odds_tick',
        provider: 'api',
        matchId: eventId,
        marketIndex: idx,
        marketLabel: mg.label,
        backOdds: mg.back.odds,
        layOdds: mg.lay.odds,
        backStake: mg.back.stake,
        layStake: mg.lay.stake,
        suspended: mg.back.suspended && mg.lay.suspended,
        direction,
        timestamp: Date.now(),
      });
    });

    this.previousPrimary.set(eventId, nextGroups);
  }

  private handleSnapshotPayload(raw: ApiEventSummary) {
    const markets = (raw.markets || []).map(normalizeMarket);
    this.upsertEventSummary(raw, markets);
    this.emitPrimaryDiffs(raw.id, markets, raw);
    for (const market of markets) {
      this.emitToSubscribers(raw.id, {
        type: 'market_update',
        provider: 'api',
        matchId: raw.id,
        market,
        timestamp: Date.now(),
      });
    }
  }

  private handleSseFrame(frame: SseFrame) {
    if (frame.id && frame.event !== 'reconnect' && frame.event !== 'error') {
      this.lastEventId = frame.id;
    }

    let payload: Record<string, unknown> = {};
    try {
      payload = JSON.parse(frame.data) as Record<string, unknown>;
    } catch {
      return;
    }

    if (frame.event === 'snapshot') {
      this.handleSnapshotPayload(payload as unknown as ApiEventSummary);
      return;
    }

    if (frame.event === 'market-update') {
      const eventId = typeof payload.event === 'string' ? payload.event : '';
      const rawMarket = payload.market as ApiMarket | undefined;
      if (!eventId || !rawMarket?.id) return;

      const market = normalizeMarket(rawMarket);
      const rec = this.events.get(eventId);
      if (rec) {
        const idx = rec.markets.findIndex((m) => m.id === market.id);
        if (idx >= 0) {
          rec.markets[idx] = market;
        } else {
          rec.markets.push(market);
        }
        rec.marketsFetchedAt = Date.now();
        const primary = findPrimaryMatchOddsMarket(rec.markets);
        if (primary?.id === market.id) {
          this.emitPrimaryDiffs(eventId, rec.markets, rec.summary);
        }
      }

      this.emitToSubscribers(eventId, {
        type: 'market_update',
        provider: 'api',
        matchId: eventId,
        market,
        timestamp: Date.now(),
      });
      return;
    }

    if (frame.event === 'market-remove') {
      const eventId = typeof payload.event === 'string' ? payload.event : '';
      const marketField = payload.market as string | { id?: string } | undefined;
      const marketId = typeof marketField === 'string' ? marketField : marketField?.id || '';
      if (!eventId || !marketId) return;

      const rec = this.events.get(eventId);
      if (rec) {
        rec.markets = rec.markets.filter((m) => m.id !== marketId);
      }

      this.emitToSubscribers(eventId, {
        type: 'market_remove',
        provider: 'api',
        matchId: eventId,
        marketRemovedId: marketId,
        timestamp: Date.now(),
      });
      return;
    }

    if (frame.event === 'event-update') {
      const ev = payload as unknown as ApiEventSummary;
      if (!ev.id) return;
      this.upsertEventSummary(ev);
      this.emitToSubscribers(ev.id, {
        type: 'event_update',
        provider: 'api',
        matchId: ev.id,
        eventPatch: {
          inplay: ev.inplay,
          state: ev.state,
          name: ev.name,
        },
        timestamp: Date.now(),
      });
      return;
    }

    if (frame.event === 'event-remove') {
      const eventId = typeof payload.id === 'string' ? payload.id : '';
      if (!eventId) return;
      this.events.delete(eventId);
      this.previousPrimary.delete(eventId);
      this.emitToSubscribers(eventId, {
        type: 'closed',
        provider: 'api',
        matchId: eventId,
        timestamp: Date.now(),
      });
      return;
    }

    if (frame.event === 'result') {
      const entry = payload as unknown as FancyResultEntry;
      if (!entry?.event?.id || !entry?.market?.id) return;

      const rec = this.events.get(entry.event.id);
      if (rec) {
        const resultItem: ExchangeMarketResult = {
          marketId: entry.market.id,
          marketName: entry.market.name,
          marketType: entry.market.type,
          status:
            entry.action === 'VOIDED'
              ? 'VOIDED'
              : entry.action === 'UNSETTLED'
                ? 'PENDING'
                : 'SETTLED',
          winner: entry.winner,
          result: entry.result,
          settledAt: entry.settledAt || entry.at,
          seq: entry.seq,
          corrected: entry.action === 'CORRECTED',
        };
        const idx = rec.settledMarkets.findIndex((r) => r.marketId === resultItem.marketId);
        if (idx >= 0) {
          rec.settledMarkets[idx] = resultItem;
        } else {
          rec.settledMarkets.push(resultItem);
        }

        this.emitToSubscribers(entry.event.id, {
          type: 'market_result',
          provider: 'api',
          matchId: entry.event.id,
          marketResult: resultItem,
          timestamp: Date.now(),
        });
      }

      for (const listener of this.resultListeners) {
        try {
          listener(entry);
        } catch {}
      }
      return;
    }

    if (frame.event === 'reconnect') {
      this.stopUpstreamStream();
      this.scheduleReconnect(500);
      return;
    }

    if (frame.event === 'error') {
      const code = String(payload.code || '');
      this.stopUpstreamStream();
      if (code === 'forbidden' || code === 'unauthorized' || code === 'quota_exceeded') {
        this.sseFatalStopped = true;
      } else {
        this.scheduleReconnect(5000);
      }
    }
  }

  /**
   * Public test helper: evaluate primary market tradeability cleanly.
   */
  static isMarketOpen = isMarketTradeable;
  static orderRunners = orderMatchOddsRunners;
}

const globalForFancy = globalThis as unknown as {
  __fancyOddsManager?: FancyOddsBookManager;
};

export function getFancyOddsManager(): FancyOddsBookManager {
  const { sportsFeedWsUrl, sportsFeedApiKey } = getServerEnv();
  const baseUrl = sportsFeedWsUrl || 'https://api-sandbox.fancyodds.live';
  const apiKey = sportsFeedApiKey || '';

  const current = globalForFancy.__fancyOddsManager;
  if (current && current.baseUrl === baseUrl && current.apiKey === apiKey) {
    return current;
  }

  current?.dispose();
  const created = new FancyOddsBookManager(baseUrl, apiKey);
  globalForFancy.__fancyOddsManager = created;
  return created;
}

/**
 * SportsDataProvider backed by Fancy Odds REST + single shared IPv4 SSE stream.
 */
export class FancyOddsProvider implements SportsDataProvider {
  listSports(): Promise<Sport[]> {
    return getFancyOddsManager().listSports();
  }

  listMatches(filter?: MatchFilter): Promise<Match[]> {
    return getFancyOddsManager().listMatches(filter);
  }

  getMatch(id: string): Promise<Match | null> {
    return getFancyOddsManager().getMatch(id);
  }

  streamOdds(matchId: string | null, onTick: (tick: OddsTick) => void): () => void {
    return getFancyOddsManager().streamOdds(matchId, onTick);
  }
}
