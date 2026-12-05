'use client';

import { ExternalLink, Tv } from 'lucide-react';
import { openWidgetWindow, type WidgetMode } from '@/lib/widgets/useWidgetStatus';

/**
 * Shown in place of the Live TV iframe whenever the vendor stream can't be framed inline
 * (vendor sends X-Frame-Options SAMEORIGIN) — avoids Chrome's broken "refused to connect" box.
 */
export function LiveTvFallback({ mode, url }: { mode: WidgetMode; url: string }) {
  return (
    <div className="flex aspect-video flex-col items-center justify-center gap-2 bg-gradient-to-b from-[#081A4B] to-[#050810] p-4 text-center">
      {mode === 'checking' ? (
        <>
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-[#fab418]" />
          <p className="text-[11px] text-white/70">Checking live stream…</p>
        </>
      ) : mode === 'unavailable' ? (
        <>
          <Tv className="h-7 w-7 text-white/40" />
          <p className="text-xs font-bold text-white/80">Live TV isn’t available for this match</p>
        </>
      ) : (
        <>
          <Tv className="h-7 w-7 text-[#fab418]" />
          <button
            type="button"
            onClick={() => openWidgetWindow(url, 'tv')}
            className="inline-flex items-center gap-1.5 rounded bg-[#ef4444] px-4 py-1.5 text-xs font-black uppercase text-white hover:bg-red-600"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Watch Live TV</span>
          </button>
          <p className="text-[10px] text-white/60">Opens in a new window</p>
        </>
      )}
    </div>
  );
}
