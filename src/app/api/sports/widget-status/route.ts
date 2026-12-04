import { NextRequest, NextResponse } from 'next/server';
import { getMatchWidgetUrls, isFramingAllowed } from '@/lib/widgets/scoreWidget';

interface CachedStatus {
  embeddable: boolean;
  expiresAt: number;
}

const CACHE_TTL_MS = 90_000;
const CHECK_TIMEOUT_MS = 3500;
const statusCache = new Map<string, CachedStatus>();

/**
 * Checks via lightweight HTTP HEAD headers whether a match's external scorecard widget
 * permits third-party iframe embedding (`frame-ancestors *`) vs "scorecard unavailable"
 * (`SAMEORIGIN` / `'self'`), preventing blocked-frame browser errors.
 */
export async function GET(req: NextRequest) {
  const eventId = req.nextUrl.searchParams.get('eventId')?.trim() || '';
  if (!/^ev_[a-zA-Z0-9_-]+$/.test(eventId)) {
    return NextResponse.json({ success: true, embeddable: false });
  }

  const cached = statusCache.get(eventId);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json({ success: true, embeddable: cached.embeddable });
  }

  const urls = getMatchWidgetUrls(eventId);
  if (!urls) {
    return NextResponse.json({ success: true, embeddable: false });
  }

  let embeddable = false;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CHECK_TIMEOUT_MS);

  try {
    let res = await fetch(urls.scorecardUrl, {
      method: 'HEAD',
      redirect: 'manual',
      cache: 'no-store',
      signal: controller.signal,
    });
    if (res.status === 405 || res.status === 501) {
      res = await fetch(urls.scorecardUrl, {
        method: 'GET',
        redirect: 'manual',
        cache: 'no-store',
        signal: controller.signal,
      });
    }
    embeddable = res.ok && isFramingAllowed(res.headers);
  } catch {
    embeddable = false;
  } finally {
    clearTimeout(timer);
  }

  statusCache.set(eventId, {
    embeddable,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });

  return NextResponse.json({ success: true, embeddable });
}
