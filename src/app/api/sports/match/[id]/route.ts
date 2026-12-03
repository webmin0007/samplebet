import { NextResponse } from 'next/server';
import { getSportsProvider } from '@/lib/providers/sports';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const { id } = await Promise.resolve(context.params);
    const provider = getSportsProvider();
    const match = await provider.getMatch(id);
    if (!match) {
      return NextResponse.json({ success: false, message: 'Match not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, match });
  } catch (err) {
    return NextResponse.json(
      { success: false, message: (err as Error).message || 'Failed to load match' },
      { status: 500 }
    );
  }
}
