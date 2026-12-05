'use client';

import { useEffect, useState } from 'react';

/**
 * - `checking`: first status request in flight
 * - `embed`: vendor has data and allows iframing → render inline iframe
 * - `popup`: vendor has data but blocks iframing (X-Frame-Options SAMEORIGIN) → open in a window
 * - `unavailable`: vendor has no data for this event → show our own fallback UI
 * - `unknown`: status check failed (network/timeout) → caller picks a safe fallback
 */
export type WidgetMode = 'checking' | 'embed' | 'popup' | 'unavailable' | 'unknown';
type ResolvedMode = Exclude<WidgetMode, 'checking'>;

/** Vendor flips headers as a match/stream goes live, so results are short-lived. */
const CACHE_TTL_MS = 60_000;
/** While not embeddable, re-check so the UI upgrades to inline once the vendor allows it. */
const RECHECK_MS = 60_000;

const clientCache = new Map<string, { mode: ResolvedMode; expiresAt: number }>();

function readCache(key: string): ResolvedMode | null {
  const hit = clientCache.get(key);
  return hit && hit.expiresAt > Date.now() ? hit.mode : null;
}

async function fetchMode(eventId: string, kind: 'sc' | 'tv'): Promise<ResolvedMode> {
  try {
    const res = await fetch(
      `/api/sports/widget-status?eventId=${encodeURIComponent(eventId)}&kind=${kind}`,
      { cache: 'no-store' }
    );
    const data = (await res.json()) as { success?: boolean; embeddable?: boolean; available?: boolean };
    if (!data.success) return 'unknown';
    const mode: ResolvedMode = !data.available ? 'unavailable' : data.embeddable ? 'embed' : 'popup';
    clientCache.set(`${kind}:${eventId}`, { mode, expiresAt: Date.now() + CACHE_TTL_MS });
    return mode;
  } catch {
    return 'unknown';
  }
}

export function useWidgetStatus(
  eventId: string | null | undefined,
  kind: 'sc' | 'tv',
  enabled = true
): WidgetMode {
  const key = eventId ? `${kind}:${eventId}` : '';
  const [mode, setMode] = useState<WidgetMode>(() => (key && readCache(key)) || 'checking');

  useEffect(() => {
    if (!enabled || !eventId) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const run = async () => {
      const next = readCache(key) ?? (await fetchMode(eventId, kind));
      if (cancelled) return;
      setMode(next);
      // Once embedded, leave the loaded iframe alone; otherwise keep checking.
      if (next !== 'embed') timer = setTimeout(run, RECHECK_MS);
    };

    setMode(readCache(key) ?? 'checking');
    void run();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [enabled, eventId, kind, key]);

  return mode;
}

/** Opens a vendor widget top-level in a pop-up (framing restrictions don't apply there). */
export function openWidgetWindow(url: string, kind: 'sc' | 'tv'): void {
  if (typeof window === 'undefined' || !url) return;
  const features =
    kind === 'tv'
      ? 'width=800,height=480,menubar=no,toolbar=no,location=no,status=no,resizable=yes'
      : 'width=420,height=680,menubar=no,toolbar=no,location=no,status=no,resizable=yes,scrollbars=yes';
  // noopener: vendor page gets no handle back to our window
  window.open(url, kind === 'tv' ? 'reddy66_livetv' : 'reddy66_scorecard', `${features},noopener`);
}
