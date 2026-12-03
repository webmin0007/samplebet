'use client';

import type { ReactNode } from 'react';
import { HierarchyProvider, useHierarchy } from './HierarchyContext';

export type { DownlineMember, HierarchyStats, TurnoverPoint } from './HierarchyContext';

// Master panel uses the shared hierarchy context, scoped automatically by RLS
// and server-side downline queries to the current master's subtree.
export function MasterProvider({ children }: { children: ReactNode }) {
  return <HierarchyProvider>{children}</HierarchyProvider>;
}

export function useMaster() {
  return useHierarchy();
}
