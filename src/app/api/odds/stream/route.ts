import { matches } from '@/data/matches';

export const dynamic = 'force-dynamic';

/**
 * GET /api/odds/stream?matchId=...
 * Server-Sent Events (SSE) live odds feed for real-time match price ticks.
 * In production, replace the interval generator with your upstream Sports Feed WebSocket relay.
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const matchId = searchParams.get('matchId');

  const encoder = new TextEncoder();
  let timer: ReturnType<typeof setInterval> | null = null;

  const stream = new ReadableStream({
    start(controller) {
      const targetMatches = matchId
        ? matches.filter((m) => m.id === matchId)
        : matches.filter((m) => m.isLive).slice(0, 8);

      const sendTick = () => {
        if (targetMatches.length === 0) return;
        const m = targetMatches[Math.floor(Math.random() * targetMatches.length)];
        const mktIdx = Math.floor(Math.random() * m.markets.length);
        const mkt = m.markets[mktIdx];
        if (!mkt || mkt.back.suspended) return;

        // Small realistic tick delta (-0.02, -0.01, +0.01, +0.02)
        const deltas = [-0.02, -0.01, 0.01, 0.02];
        const delta = deltas[Math.floor(Math.random() * deltas.length)];
        const newBack = Math.max(1.02, Number((mkt.back.odds + delta).toFixed(2)));
        const newLay = Math.max(
          Number((newBack + 0.02).toFixed(2)),
          Number((mkt.lay.odds + delta).toFixed(2))
        );

        const payload = {
          type: 'odds_tick',
          matchId: m.id,
          marketIndex: mktIdx,
          marketLabel: mkt.label,
          backOdds: newBack,
          layOdds: newLay,
          backStake: mkt.back.stake,
          layStake: mkt.lay.stake,
          direction: delta > 0 ? 'up' : 'down',
          timestamp: Date.now(),
        };

        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
        } catch {
          if (timer) clearInterval(timer);
        }
      };

      // Initial connection ping
      controller.enqueue(
        encoder.encode(
          `data: ${JSON.stringify({ type: 'connected', matchId: matchId || 'all', timestamp: Date.now() })}\n\n`
        )
      );

      timer = setInterval(sendTick, 2500);
    },
    cancel() {
      if (timer) clearInterval(timer);
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
