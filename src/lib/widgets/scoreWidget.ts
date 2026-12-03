import { envConfig } from '@/lib/env';

export interface MatchWidgetUrls {
  scorecardUrl: string;
  liveTvUrl: string;
}

/**
 * Build external Scorecard and Live TV popup/tab URLs for Fancy Odds events (`ev_*`).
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
 * Open Live TV stream in a compact 480x320 popup window per provider guidelines
 * (iframe embedding is disabled on localhost).
 */
export function openLiveTvPopup(liveTvUrl: string): Window | null {
  if (typeof window === 'undefined' || !liveTvUrl) return null;
  return window.open(
    liveTvUrl,
    'livetv',
    'width=480,height=320,menubar=no,toolbar=no,location=no,status=no,resizable=yes,scrollbars=yes'
  );
}
