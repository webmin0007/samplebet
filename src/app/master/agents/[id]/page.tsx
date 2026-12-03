'use client';

import { use } from 'react';
import { PlayerDetailView } from '@/components/panel/PlayerDetailView';

export default function MasterAgentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <PlayerDetailView userId={id} backHref="/master/agents" />;
}
