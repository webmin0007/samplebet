import { getServerEnv } from '@/lib/env';
import { getSportsProvider } from '@/lib/providers/sports';
import { ensureAutoSettlerSubscribed } from '@/lib/providers/sports/auto-settler';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const matchId = searchParams.get('matchId');
  const { sportsFeedProvider } = getServerEnv();
  const provider = getSportsProvider();

  if (sportsFeedProvider === 'api') {
    ensureAutoSettlerSubscribed();
  }

  const encoder = new TextEncoder();
  let unsubscribe: (() => void) | null = null;
  let keepaliveTimer: ReturnType<typeof setInterval> | null = null;
  let cleaned = false;

  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    if (keepaliveTimer) {
      clearInterval(keepaliveTimer);
      keepaliveTimer = null;
    }
    if (unsubscribe) {
      unsubscribe();
      unsubscribe = null;
    }
  };

  req.signal?.addEventListener('abort', cleanup, { once: true });

  const stream = new ReadableStream({
    start(controller) {
      unsubscribe = provider.streamOdds(matchId, (tick) => {
        if (cleaned) return;
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(tick)}\n\n`));
        } catch {
          cleanup();
        }
      });

      keepaliveTimer = setInterval(() => {
        if (cleaned) return;
        try {
          controller.enqueue(encoder.encode(`: heartbeat\n\n`));
        } catch {
          cleanup();
        }
      }, 20_000);
    },
    cancel() {
      cleanup();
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
