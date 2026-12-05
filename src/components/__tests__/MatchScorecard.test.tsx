import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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

type Status = { success: boolean; embeddable: boolean; available: boolean };
const EMBED: Status = { success: true, embeddable: true, available: true };

function mockWidgetStatus(byKind: { sc?: Status; tv?: Status }) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      const kind = String(url).includes('kind=tv') ? 'tv' : 'sc';
      return { json: async () => byKind[kind] ?? EMBED } as Response;
    })
  );
}

beforeEach(() => mockWidgetStatus({}));
afterEach(() => vi.unstubAllGlobals());

describe('MatchScorecard vendor framing guard', () => {
  it('hides the scorecard iframe and shows own panel when vendor has no data', async () => {
    mockWidgetStatus({ sc: { success: true, embeddable: false, available: false } });
    render(<MatchScorecard match={makeMatch('ev_nodata001')} isDesktop />);
    expect(await screen.findByText('IN PLAY')).toBeInTheDocument();
    expect(screen.queryByTitle('Abu Dhabi Knight Riders Live Scorecard')).not.toBeInTheDocument();
    expect(screen.queryByText(/open scorecard/i)).not.toBeInTheDocument();
  });

  it('offers Open Scorecard window when data exists but framing is blocked', async () => {
    mockWidgetStatus({ sc: { success: true, embeddable: false, available: true } });
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    render(<MatchScorecard match={makeMatch('ev_blocked001')} isDesktop />);
    fireEvent.click(await screen.findByRole('button', { name: /open scorecard/i }));
    expect(open).toHaveBeenCalledWith(
      expect.stringContaining('/sc?event=ev_blocked001'),
      'reddy66_scorecard',
      expect.stringContaining('noopener')
    );
    expect(screen.queryByTitle('Abu Dhabi Knight Riders Live Scorecard')).not.toBeInTheDocument();
    open.mockRestore();
  });

  it('keeps scorecard iframe if the status check itself fails (fail-open)', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
    render(<MatchScorecard match={makeMatch('ev_offline001')} isDesktop />);
    const iframe = screen.getByTitle('Abu Dhabi Knight Riders Live Scorecard');
    await vi.waitFor(() => expect(iframe.className).not.toContain('invisible'));
  });

  it('never renders a blocked Live TV iframe; offers Watch Live TV window instead', async () => {
    mockWidgetStatus({ tv: { success: true, embeddable: false, available: true } });
    render(<MatchScorecard match={makeMatch('ev_tvblock01')} isDesktop={false} inlineTvActive />);
    expect(await screen.findByRole('button', { name: /watch live tv/i })).toBeInTheDocument();
    expect(screen.queryByTitle('Live TV Stream')).not.toBeInTheDocument();
  });

  it('renders Live TV iframe when vendor allows embedding', async () => {
    mockWidgetStatus({ tv: EMBED });
    render(<MatchScorecard match={makeMatch('ev_tvembed01')} isDesktop={false} inlineTvActive />);
    expect(await screen.findByTitle('Live TV Stream')).toBeInTheDocument();
  });
});

describe('MatchScorecard horizontal slider', () => {
  it('embeds inline Live Scorecard iframe for ev_* matches without popup buttons', () => {
    render(<MatchScorecard match={makeMatch()} markets={makeMarkets()} isDesktop />);

    const iframe = screen.getByTitle('Abu Dhabi Knight Riders Live Scorecard') as HTMLIFrameElement;
    expect(iframe).toBeInTheDocument();
    expect(iframe.src).toContain('https://score-staging.s3ven777.live/sc?event=ev_xpksy2u9pvj6rjha');

    expect(screen.queryByText(/open scorecard/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /scorecard/i })).not.toBeInTheDocument();
  });

  it('switches via arrows, pill tabs, dots, and touch swipe (all slides mounted; inactive hidden)', () => {
    render(<MatchScorecard match={makeMatch()} markets={makeMarkets()} isDesktop={false} />);

    const track = screen.getByTestId('scorecard-slider-track');
    // Iframe stays mounted across slide switches so STATSCOREWidget state is preserved
    const iframe = screen.getByTitle('Abu Dhabi Knight Riders Live Scorecard');
    expect(iframe).toBeInTheDocument();
    // Slide 0 (scorecard) is active — its wrapper is NOT hidden
    expect(iframe.closest('.hidden')).toBeNull();

    // Click Next arrow -> Slide 1 (Match Stats) active, scorecard wrapper gains 'hidden'
    fireEvent.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(screen.getByText('67%')).toBeInTheDocument();
    expect(screen.getByText('33%')).toBeInTheDocument();
    expect(screen.getByText('4 Total Markets')).toBeInTheDocument();
    expect(iframe.closest('.hidden')).not.toBeNull();

    // Click Next arrow -> Slide 2 (Live TV on mobile)
    fireEvent.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(screen.getByText(/Live TV Stream Ready/i)).toBeInTheDocument();

    // Touch swipe right (prev) -> back to Slide 1
    const sliderArea = track.parentElement!;
    fireEvent.touchStart(sliderArea, { touches: [{ clientX: 80, clientY: 100 }] });
    fireEvent.touchEnd(sliderArea, { changedTouches: [{ clientX: 200, clientY: 102 }] });
    expect(screen.getByText('4 Total Markets')).toBeInTheDocument();

    // Click indicator dot -> Live Scorecard (Slide 0) again, wrapper no longer hidden
    fireEvent.click(screen.getByRole('button', { name: 'Go to Live Scorecard' }));
    expect(iframe.closest('.hidden')).toBeNull();
  });

  it('locks iframe to fixed height regardless of vendor postMessage', () => {
    render(<MatchScorecard match={makeMatch()} isDesktop />);
    const iframe = screen.getByTitle('Abu Dhabi Knight Riders Live Scorecard') as HTMLIFrameElement;
    expect(iframe.style.height).toBe('200px');

    // Even a trusted-origin height message is ignored — all games keep the same UI size
    fireEvent(
      window,
      new MessageEvent('message', {
        origin: 'https://score-staging.s3ven777.live',
        data: { height: 320 },
      })
    );
    expect(iframe.style.height).toBe('200px');
  });

  it('omits Live TV slide on desktop when inlineTvActive is false to preserve TV minutes', () => {
    render(<MatchScorecard match={makeMatch()} isDesktop inlineTvActive={false} />);
    expect(screen.queryByRole('button', { name: 'Live TV' })).not.toBeInTheDocument();
  });
});
