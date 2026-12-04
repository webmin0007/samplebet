import { afterEach, describe, expect, it, vi } from 'vitest';

describe('scoreWidget helpers', () => {
  const originalUrl = process.env.NEXT_PUBLIC_SCORE_WIDGET_URL;
  const originalToken = process.env.NEXT_PUBLIC_SCORE_WIDGET_TOKEN;

  afterEach(() => {
    process.env.NEXT_PUBLIC_SCORE_WIDGET_URL = originalUrl;
    process.env.NEXT_PUBLIC_SCORE_WIDGET_TOKEN = originalToken;
    vi.resetModules();
  });

  it('builds exact /sc and /tv URLs for valid ev_* matches when token is set', async () => {
    process.env.NEXT_PUBLIC_SCORE_WIDGET_URL = 'https://score-staging.s3ven777.live/';
    process.env.NEXT_PUBLIC_SCORE_WIDGET_TOKEN = 'em_testToken123';

    const { getMatchWidgetUrls } = await import('../scoreWidget');
    expect(getMatchWidgetUrls('ev_kkgzbjiw64tyt8cd')).toEqual({
      scorecardUrl: 'https://score-staging.s3ven777.live/sc?event=ev_kkgzbjiw64tyt8cd&t=em_testToken123',
      liveTvUrl: 'https://score-staging.s3ven777.live/tv?event=ev_kkgzbjiw64tyt8cd&t=em_testToken123',
    });
  });

  it('returns null for non-feed mock IDs or placeholder/empty tokens', async () => {
    process.env.NEXT_PUBLIC_SCORE_WIDGET_URL = 'https://score-staging.s3ven777.live';
    process.env.NEXT_PUBLIC_SCORE_WIDGET_TOKEN = 'your-widget-token-here';

    const { getMatchWidgetUrls } = await import('../scoreWidget');
    expect(getMatchWidgetUrls('ev_kkgzbjiw64tyt8cd')).toBeNull();

    process.env.NEXT_PUBLIC_SCORE_WIDGET_TOKEN = 'em_testToken123';
    vi.resetModules();
    const { getMatchWidgetUrls: getWithRealToken } = await import('../scoreWidget');
    expect(getWithRealToken('mock-cricket-1')).toBeNull();
  });
});
