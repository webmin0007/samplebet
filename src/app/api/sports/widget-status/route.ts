import { NextRequest, NextResponse } from 'next/server';
import { getMatchWidgetUrls, isFramingAllowed } from '@/lib/widgets/scoreWidget';

interface CachedStatus {
  embeddable: boolean;
  available: boolean;
  expiresAt: number;
}

type WidgetKind = 'sc' | 'tv';

// Vendor flips framing headers as a stream goes live — keep this short.
const CACHE_TTL_MS = 45_000;
const CHECK_TIMEOUT_MS = 3500;
const statusCache = new Map<string, CachedStatus>();

/** Vendor serves a tiny placeholder page ("… isn’t available for this match.") when there is no data. */
const UNAVAILABLE_RE = /isn[’']t available/i;

/**
 * Checks whether a match's external widget (`kind=sc` scorecard, `kind=tv` live TV):
 * - `available`: vendor has real content for this event (not the placeholder page)
 * - `embeddable`: vendor permits third-party iframe embedding (`frame-ancestors *`,
 *   no `X-Frame-Options: SAMEORIGIN`), so rendering it inline won't show a blocked frame.
 */
export async function GET(req: NextRequest) {
  const eventId = req.nextUrl.searchParams.get('eventId')?.trim() || '';
  const kind: WidgetKind = req.nextUrl.searchParams.get('kind') === 'tv' ? 'tv' : 'sc';

  if (!/^ev_[a-zA-Z0-9_-]+$/.test(eventId)) {
    return NextResponse.json({ success: true, embeddable: false, available: false });
  }

  const cacheKey = `${kind}:${eventId}`;
  const cached = statusCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json({
      success: true,
      embeddable: cached.embeddable,
      available: cached.available,
    });
  }

  const urls = getMatchWidgetUrls(eventId);
  if (!urls) {
    return NextResponse.json({ success: true, embeddable: false, available: false });
  }

  const target = kind === 'tv' ? urls.liveTvUrl : urls.scorecardUrl;
  let embeddable = false;
  let available = false;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CHECK_TIMEOUT_MS);

  try {
    // GET (not HEAD) — the page is ~1–2 KB and the body tells us whether data exists.
    const res = await fetch(target, {
      method: 'GET',
      redirect: 'manual',
      cache: 'no-store',
      signal: controller.signal,
    });
    if (res.ok) {
      const body = (await res.text()).slice(0, 8192);
      available = !UNAVAILABLE_RE.test(body);
      embeddable = available && isFramingAllowed(res.headers);
    }
  } catch {
    // Network/timeout — report unknown as not confirmed; client decides its fallback.
    return NextResponse.json({ success: false, embeddable: false, available: false });
  } finally {
    clearTimeout(timer);
  }

  statusCache.set(cacheKey, {
    embeddable,
    available,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });

  return NextResponse.json({ success: true, embeddable, available });
}
