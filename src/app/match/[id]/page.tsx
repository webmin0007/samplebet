'use client';

import { useParams } from 'next/navigation';
import { MatchDetailView } from '@/components/MatchDetailView';

export default function MatchDetailPage() {
  const params = useParams<{ id: string }>();
  return <MatchDetailView matchId={params?.id || ''} />;
}
