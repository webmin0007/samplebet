'use client';

import type { ReactNode } from 'react';
import { HierarchyProvider, useHierarchy } from './HierarchyContext';

export type { DownlineMember, HierarchyStats, TurnoverPoint } from './HierarchyContext';

// Admin / Super Admin see the full hierarchy. Same shared context, just
// un-scoped by server-side RBAC for admin-and-above roles.
export function AdminHierarchyProvider({ children }: { children: ReactNode }) {
  return <HierarchyProvider>{children}</HierarchyProvider>;
}

export function useAdminHierarchy() {
  return useHierarchy();
}
