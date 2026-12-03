import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';

interface ProfileRow {
  id: string;
  username: string;
  role: string;
  parent_id: string | null;
  credit_balance: number;
  commission_pct: number;
  status: string;
}

interface TreeNode {
  id: string;
  username: string;
  role: string;
  parent_id: string | null;
  credit_balance: number;
  commission_pct: number;
  status: string;
  children: TreeNode[];
  descendant_count: number;
}

export const GET = withAuth(
  async ({ ctx }) => {
    const { supabase, profile } = ctx;

    // Get all descendants
    const { data: downline } = await supabase.rpc('get_downline_ids', { p_user_id: profile.id });
    const ids = (downline || []).map((r: { id: string }) => r.id);
    ids.push(profile.id); // include self as root

    const { data: nodes, error } = await supabase
      .from('profiles')
      .select('id, username, role, parent_id, credit_balance, commission_pct, status')
      .in('id', ids);

    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }

    // Build tree
    const map = new Map<string, TreeNode>();
    (nodes as ProfileRow[]).forEach((n) => {
      map.set(n.id, {
        id: n.id,
        username: n.username,
        role: n.role,
        parent_id: n.parent_id,
        credit_balance: Number(n.credit_balance),
        commission_pct: Number(n.commission_pct),
        status: n.status,
        children: [],
        descendant_count: 0,
      });
    });

    (nodes as ProfileRow[]).forEach((n) => {
      if (n.parent_id && map.has(n.parent_id)) {
        map.get(n.parent_id)!.children.push(map.get(n.id)!);
      }
    });

    // Compute descendant counts
    function countDesc(node: TreeNode): number {
      let c = node.children.length;
      node.children.forEach((child) => {
        c += countDesc(child);
      });
      node.descendant_count = c;
      return c;
    }

    const root = map.get(profile.id);
    if (root) countDesc(root);

    return NextResponse.json({ success: true, root });
  },
  { role: 'agent' }
);
