'use client';

import { useState } from 'react';
import { ChevronDown, ChevronRight, Shield, Crown, UserCheck, User as UserIcon } from 'lucide-react';

export interface TreeNode {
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

const ROLE_COLOR: Record<string, string> = {
  super_admin: 'bg-rose-100 text-rose-700',
  admin: 'bg-amber-100 text-amber-700',
  master: 'bg-violet-100 text-violet-700',
  agent: 'bg-sky-100 text-sky-700',
  user: 'bg-slate-100 text-slate-700',
};

function RoleIcon({ role, className }: { role: string; className?: string }) {
  if (role === 'super_admin') return <Shield className={className} />;
  if (role === 'admin') return <Shield className={className} />;
  if (role === 'master') return <Crown className={className} />;
  if (role === 'agent') return <UserCheck className={className} />;
  return <UserIcon className={className} />;
}

function formatInr(n: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);
}

interface NodeProps {
  node: TreeNode;
  depth: number;
}

function TreeRow({ node, depth }: NodeProps) {
  const [open, setOpen] = useState(depth < 2);
  const hasChildren = node.children.length > 0;

  return (
    <div>
      <div
        className="group flex items-center gap-2 border-b border-slate-100 py-2 hover:bg-slate-50"
        style={{ paddingLeft: `${8 + depth * 24}px` }}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="rounded p-0.5 hover:bg-slate-200"
          >
            {open ? (
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
            )}
          </button>
        ) : (
          <span className="h-3.5 w-3.5" />
        )}
        <span
          className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
            ROLE_COLOR[node.role] || 'bg-slate-100 text-slate-700'
          }`}
        >
          <RoleIcon role={node.role} className="h-3 w-3" />
          {node.role}
        </span>
        <span className="flex-1 text-xs font-bold text-slate-800">{node.username}</span>
        {node.role !== 'user' && node.role !== 'super_admin' && (
          <span className="text-[10px] text-slate-500">
            Credit: <span className="font-bold text-emerald-700">{formatInr(node.credit_balance)}</span>
          </span>
        )}
        {hasChildren && (
          <span className="text-[10px] text-slate-400">
            {node.descendant_count} descendant{node.descendant_count !== 1 ? 's' : ''}
          </span>
        )}
      </div>
      {open && hasChildren && (
        <div>
          {node.children.map((child) => (
            <TreeRow key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export function HierarchyTree({ root }: { root: TreeNode | null }) {
  if (!root) {
    return <div className="text-sm text-slate-400">No hierarchy data.</div>;
  }
  return (
    <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
      <TreeRow node={root} depth={0} />
    </div>
  );
}
