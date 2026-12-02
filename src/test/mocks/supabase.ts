import { vi } from 'vitest';

export interface MockProfile {
  id: string;
  username: string;
  role: 'user' | 'agent' | 'admin';
  status: 'active' | 'suspended' | 'blocked';
  full_name?: string | null;
  email?: string | null;
}

export interface MockSupabaseOptions {
  user?: { id: string; email?: string } | null;
  profile?: MockProfile | null;
  authError?: Error | null;
  rpcResponses?: Record<string, unknown>;
}

export function createMockSupabase(opts: MockSupabaseOptions = {}) {
  const rpc = vi.fn(async (name: string) => {
    if (opts.rpcResponses && name in opts.rpcResponses) {
      return { data: opts.rpcResponses[name], error: null };
    }
    return { data: { success: true }, error: null };
  });

  const from = vi.fn((table: string) => {
    const builder = {
      _table: table,
      select: vi.fn(() => builder),
      eq: vi.fn(() => builder),
      single: vi.fn(async () => {
        if (table === 'profiles') {
          return { data: opts.profile || null, error: opts.profile ? null : { message: 'not found' } };
        }
        return { data: null, error: null };
      }),
      insert: vi.fn(() => builder),
      update: vi.fn(() => builder),
      delete: vi.fn(() => builder),
      order: vi.fn(() => builder),
      limit: vi.fn(() => builder),
      range: vi.fn(() => builder),
      gte: vi.fn(() => builder),
      in: vi.fn(() => builder),
      gt: vi.fn(() => builder),
      or: vi.fn(() => builder),
    };
    return builder;
  });

  const auth = {
    getUser: vi.fn(async () => {
      if (opts.authError) {
        return { data: { user: null }, error: opts.authError };
      }
      return { data: { user: opts.user || null }, error: null };
    }),
  };

  return { from, rpc, auth };
}
