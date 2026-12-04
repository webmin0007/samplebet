import { envConfig } from '@/lib/env';

export interface MatchWidgetUrls {
  scorecardUrl: string;
  liveTvUrl: string;
}

/**
 * Build external Scorecard and Live TV widget URLs for Fancy Odds events (`ev_*`).
 * Returns `null` if widget token is unset/placeholder or the match ID is a non-feed mock ID.
 */
export function getMatchWidgetUrls(eventId: string): MatchWidgetUrls | null {
  const token = envConfig.scoreWidgetToken.trim();
  const base = envConfig.scoreWidgetUrl.trim().replace(/\/+$/, '');
  if (!token || token.includes('your-widget-token') || !base) {
    return null;
  }
  if (!eventId || !eventId.startsWith('ev_')) {
    return null;
  }

  const encodedEvent = encodeURIComponent(eventId);
  const encodedToken = encodeURIComponent(token);

  return {
    scorecardUrl: `${base}/sc?event=${encodedEvent}&t=${encodedToken}`,
    liveTvUrl: `${base}/tv?event=${encodedEvent}&t=${encodedToken}`,
  };
}

/**
 * Open Live Scorecard in a 420x680 pop-up window per provider spec
 * (use inside an <a href target="_blank"> click handler with preventDefault fallback).
 */
export function openScorecardPopup(scorecardUrl: string): Window | null {
  if (typeof window === 'undefined' || !scorecardUrl) return null;
  return window.open(
    scorecardUrl,
    'scorecard',
    'width=420,height=680,menubar=no,toolbar=no,location=no,status=no,resizable=yes,scrollbars=yes'
  );
}

/**
 * Checks HTTP response headers from a widget URL to confirm third-party
 * framing is permitted (`frame-ancestors *` without `X-Frame-Options` block).
 */
export function isFramingAllowed(headers: Pick<Headers, 'get'>): boolean {
  const xfo = (headers.get('x-frame-options') || '').trim().toLowerCase();
  if (xfo === 'deny' || xfo === 'sameorigin') {
    return false;
  }
  const csp = (headers.get('content-security-policy') || '').toLowerCase();
  const match = csp.match(/frame-ancestors\s+([^;]+)/);
  if (match) {
    const directive = match[1].trim();
    if (directive.includes("'none'") || directive.includes("'self'")) {
      return false;
    }
    return directive.includes('*');
  }
  return true;
}
