import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';
import { settleOpenBetsFromFeed } from '@/lib/providers/sports/auto-settler';

export const POST = withAuth(
  async () => {
    const summary = await settleOpenBetsFromFeed();
    return NextResponse.json({
      success: summary.errors.length === 0,
      ...summary,
    });
  },
  { role: 'admin' }
);
