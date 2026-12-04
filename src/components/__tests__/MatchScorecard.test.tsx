import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { ExchangeMarket, Match } from '@/types';
import { MatchScorecard } from '../MatchScorecard';

vi.mock('@/lib/widgets/scoreWidget', () => ({
  getMatchWidgetUrls: (eventId: string) =>
    eventId.startsWith('ev_')
      ? {
          scorecardUrl: `https://score-staging.s3ven777.live/sc?event=${eventId}&t=em_test`,
          liveTvUrl: `https://score-staging.s3ven777.live/tv?event=${eventId}&t=em_test`,
        }
      : null,
}));

function makeMatch(id = 'ev_xpksy2u9pvj6rjha'): Match {
  return {
    id,
    sportId: 'cricket',
    league: 'International League T20',
    teamA: 'Abu Dhabi Knight Riders',
    teamB: 'Gulf Giants',
    isLive: true,
    startTime: '2026-12-03T14:30:00Z',
    markets: [],
  };
}

function makeMarkets(): ExchangeMarket[] {
  return [
    {
      id: 'mk-mo',
      name: 'Match Odds',
      type: 'match_odds',
      format: 'decimal',
      status: 'OPEN',
      runners: [
        {
          id: 'r1',
          name: 'Abu Dhabi Knight Riders',
          back: [{ price: 1.5, size: 10000 }],
          lay: [{ price: 1.52, size: 10000 }],
        },
        {
          id: 'r2',
          name: 'Gulf Giants',
          back: [{ price: 3.0, size: 8000 }],
          lay: [{ price: 3.1, size: 8000 }],
        },
      ],
    },
    {
      id: 'mk-bm',
      name: 'Bookmaker',
      type: 'bookmaker',
      format: 'rate',
      status: 'OPEN',
      runners: [],
    },
    {
      id: 'mk-f1',
      name: '6 Over Runs ADKR',
      type: 'fancy',
      format: 'line',
      status: 'OPEN',
      runners: [
        {
          id: 'fr1',
          name: '6 Over Runs',
          back: [{ price: 48, size: 100 }],
          lay: [{ price: 46, size: 100 }],
        },
      ],
    },
    {
      id: 'mk-ld',
      name: '10 Over ADKR Last Digit',
      type: 'fancy',
      format: 'decimal',
      status: 'OPEN',
      runners: Array.from({ length: 10 }, (_, d) => ({
        id: `d-${d}`,
        name: `${d} Number`,
        back: [{ price: 9.8, size: 100000 }],
        lay: [],
      })),
    },
  ];
}

describe('MatchScorecard horizontal slider', () => {
  it('embeds inline Live Scorecard iframe for ev_* matches without popup buttons', () => {
    render(<MatchScorecard match={makeMatch()} markets={makeMarkets()} isDesktop />);

    const iframe = screen.getByTitle('Abu Dhabi Knight Riders Live Scorecard') as HTMLIFrameElement;
    expect(iframe).toBeInTheDocument();
    expect(iframe.src).toContain('https://score-staging.s3ven777.live/sc?event=ev_xpksy2u9pvj6rjha');

    expect(screen.queryByText(/open scorecard/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /scorecard/i })).not.toBeInTheDocument();
  });

  it('switches horizontally via arrows, pill tabs, dots, and touch swipe', () => {
    render(<MatchScorecard match={makeMatch()} markets={makeMarkets()} isDesktop={false} />);

    const track = screen.getByTestId('scorecard-slider-track');
    expect(track.style.transform).toBe('translateX(-0%)');

    // Click Next arrow -> Slide 1 (Match Stats)
    fireEvent.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(track.style.transform).toBe('translateX(-100%)');

    // Verify Match Stats slide displays real probabilities & distribution counts
    expect(screen.getByText('67%')).toBeInTheDocument();
    expect(screen.getByText('33%')).toBeInTheDocument();
    expect(screen.getByText('4 Total Markets')).toBeInTheDocument();

    // Click Next arrow -> Slide 2 (Live TV on mobile)
    fireEvent.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(track.style.transform).toBe('translateX(-200%)');

    // Touch swipe right (prev) -> back to Slide 1
    const sliderArea = track.parentElement!;
    fireEvent.touchStart(sliderArea, { touches: [{ clientX: 80, clientY: 100 }] });
    fireEvent.touchEnd(sliderArea, { changedTouches: [{ clientX: 200, clientY: 102 }] });
    expect(track.style.transform).toBe('translateX(-100%)');

    // Click indicator dot -> Live Scorecard (Slide 0)
    fireEvent.click(screen.getByRole('button', { name: 'Go to Live Scorecard' }));
    expect(track.style.transform).toBe('translateX(-0%)');
  });

  it('resizes inline widget height only on trusted postMessage origin', () => {
    render(<MatchScorecard match={makeMatch()} isDesktop />);
    const iframe = screen.getByTitle('Abu Dhabi Knight Riders Live Scorecard') as HTMLIFrameElement;
    expect(iframe.style.height).toBe('285px');

    // Untrusted origin ignored
    fireEvent(
      window,
      new MessageEvent('message', {
        origin: 'https://untrusted.example.com',
        data: { height: 420 },
      })
    );
    expect(iframe.style.height).toBe('285px');

    // Trusted origin accepted and clamped
    fireEvent(
      window,
      new MessageEvent('message', {
        origin: 'https://score-staging.s3ven777.live',
        data: { height: 390 },
      })
    );
    expect(iframe.style.height).toBe('390px');
  });

  it('omits Live TV slide on desktop when inlineTvActive is false to preserve TV minutes', () => {
    render(<MatchScorecard match={makeMatch()} isDesktop inlineTvActive={false} />);
    expect(screen.queryByRole('button', { name: 'Live TV' })).not.toBeInTheDocument();
  });
});
