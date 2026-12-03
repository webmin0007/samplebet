'use client';

import { use } from 'react';
import { PlayerDetailView } from '@/components/panel/PlayerDetailView';

export default function MasterUserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <PlayerDetailView userId={id} backHref="/master/users" />;
}
