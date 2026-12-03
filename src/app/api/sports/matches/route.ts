import { NextResponse } from 'next/server';
import { getSportsProvider } from '@/lib/providers/sports';
import { toAppSportId } from '@/lib/providers/sports/odds-math';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const rawSport = searchParams.get('sport');
    const sport = rawSport ? toAppSportId(rawSport) : undefined;
    const live = searchParams.get('live');
    const limit = searchParams.get('limit');

    const provider = getSportsProvider();
    const matches = await provider.listMatches({
      sportId: sport,
      live: live === 'true' ? true : live === 'false' ? false : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
    });

    return NextResponse.json({ success: true, matches });
  } catch (err) {
    return NextResponse.json(
      { success: false, message: (err as Error).message || 'Failed to load matches', matches: [] },
      { status: 500 }
    );
  }
}
