import { getSportsProvider } from '@/lib/providers/sports';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const matchId = searchParams.get('matchId');
  const provider = getSportsProvider();

  const encoder = new TextEncoder();
  let unsubscribe: (() => void) | null = null;

  const stream = new ReadableStream({
    start(controller) {
      unsubscribe = provider.streamOdds(matchId, (tick) => {
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(tick)}\n\n`));
        } catch {
          if (unsubscribe) unsubscribe();
        }
      });
    },
    cancel() {
      if (unsubscribe) unsubscribe();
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
