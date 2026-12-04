import { NextResponse } from 'next/server';
import { getSportsProvider } from '@/lib/providers/sports';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const provider = getSportsProvider();
    const sports = await provider.listSports();
    return NextResponse.json({ success: true, sports });
  } catch (err) {
    return NextResponse.json(
      { success: false, message: (err as Error).message || 'Failed to load sports', sports: [] },
      { status: 500 }
    );
  }
}
