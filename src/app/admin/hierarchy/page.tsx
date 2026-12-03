'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { HierarchyTree, type TreeNode } from '@/components/panel/HierarchyTree';

export default function AdminHierarchyPage() {
  const { accessToken } = useAuth();
  const [root, setRoot] = useState<TreeNode | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    const res = await fetch('/api/panel/hierarchy/tree', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const data = await res.json();
    if (data.success) setRoot(data.root);
    setLoading(false);
  }, [accessToken]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-black text-slate-900">Hierarchy Tree</h1>
        <p className="text-xs text-slate-500">
          Full tree view of your entire downline. Click arrows to expand.
        </p>
      </div>

      {loading ? (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-400">
          Loading hierarchy...
        </div>
      ) : (
        <HierarchyTree root={root} />
      )}
    </div>
  );
}
