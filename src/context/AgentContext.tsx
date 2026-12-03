'use client';

import type { ReactNode } from 'react';
import { HierarchyProvider, useHierarchy } from './HierarchyContext';

export type { DownlineMember, HierarchyStats, TurnoverPoint } from './HierarchyContext';

// Agent panel uses the shared hierarchy context, scoped to the agent's own users.
export function AgentProvider({ children }: { children: ReactNode }) {
  return <HierarchyProvider>{children}</HierarchyProvider>;
}

export function useAgentPanel() {
  return useHierarchy();
}
