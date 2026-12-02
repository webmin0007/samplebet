'use client';

import { useParams } from 'next/navigation';
import { MatchDetailView } from '@/components/MatchDetailView';

export default function ExchangeMatchDetailPage() {
  const params = useParams<{ id: string }>();
  return <MatchDetailView matchId={params?.id || ''} />;
}
