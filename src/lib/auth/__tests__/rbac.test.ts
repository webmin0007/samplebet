import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthError, requireAdmin, requireAgent, requireUser } from '@/lib/auth/rbac';
import { createMockSupabase, type MockProfile } from '@/test/mocks/supabase';

vi.mock('@/lib/supabase/server', () => ({
  getSupabaseAdminClient: vi.fn(),
}));

import { getSupabaseAdminClient } from '@/lib/supabase/server';

const makeReq = (token: string | null) =>
  new Request('http://localhost/api/test', {
    headers: token ? { authorization: `Bearer ${token}` } : {},
  });

const ADMIN: MockProfile = {
  id: 'admin-1',
  username: 'admin',
  role: 'admin',
  status: 'active',
};

const USER: MockProfile = {
  id: 'user-1',
  username: 'alice',
  role: 'user',
  status: 'active',
};

describe('rbac', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('requireUser rejects a missing token with 401 NO_SESSION', async () => {
    const sb = createMockSupabase({ user: null, profile: null });
    (getSupabaseAdminClient as ReturnType<typeof vi.fn>).mockReturnValue(sb);

    await expect(requireUser(makeReq(null))).rejects.toMatchObject({
      code: 'NO_SESSION',
      statusCode: 401,
    });
  });

  it('requireUser rejects an invalid token with 401 INVALID_TOKEN', async () => {
    const sb = createMockSupabase({
      user: null,
      profile: null,
      authError: new Error('jwt expired'),
    });
    (getSupabaseAdminClient as ReturnType<typeof vi.fn>).mockReturnValue(sb);

    await expect(requireUser(makeReq('bad-token'))).rejects.toMatchObject({
      code: 'INVALID_TOKEN',
      statusCode: 401,
    });
  });

  it('requireUser rejects when profile is missing (user signed up but trigger failed)', async () => {
    const sb = createMockSupabase({ user: { id: 'u1' }, profile: null });
    (getSupabaseAdminClient as ReturnType<typeof vi.fn>).mockReturnValue(sb);

    await expect(requireUser(makeReq('tok'))).rejects.toMatchObject({
      code: 'PROFILE_MISSING',
      statusCode: 404,
    });
  });

  it('requireUser rejects suspended account with 403', async () => {
    const sb = createMockSupabase({
      user: { id: 'user-1' },
      profile: { ...USER, status: 'suspended' },
    });
    (getSupabaseAdminClient as ReturnType<typeof vi.fn>).mockReturnValue(sb);

    await expect(requireUser(makeReq('tok'))).rejects.toMatchObject({
      code: 'FORBIDDEN',
      statusCode: 403,
    });
  });

  it('requireUser rejects blocked account during resolveAuth', async () => {
    const sb = createMockSupabase({
      user: { id: 'user-1' },
      profile: { ...USER, status: 'blocked' },
    });
    (getSupabaseAdminClient as ReturnType<typeof vi.fn>).mockReturnValue(sb);

    await expect(requireUser(makeReq('tok'))).rejects.toMatchObject({
      code: 'BLOCKED',
      statusCode: 403,
    });
  });

  it('requireUser accepts an active normal user', async () => {
    const sb = createMockSupabase({ user: { id: 'user-1' }, profile: USER });
    (getSupabaseAdminClient as ReturnType<typeof vi.fn>).mockReturnValue(sb);

    const ctx = await requireUser(makeReq('tok'));
    expect(ctx.profile.role).toBe('user');
    expect(ctx.profile.status).toBe('active');
  });

  it('requireAdmin rejects a non-admin user with 403', async () => {
    const sb = createMockSupabase({ user: { id: 'user-1' }, profile: USER });
    (getSupabaseAdminClient as ReturnType<typeof vi.fn>).mockReturnValue(sb);

    await expect(requireAdmin(makeReq('tok'))).rejects.toMatchObject({
      code: 'FORBIDDEN',
      statusCode: 403,
    });
  });

  it('requireAdmin accepts an admin user', async () => {
    const sb = createMockSupabase({ user: { id: 'admin-1' }, profile: ADMIN });
    (getSupabaseAdminClient as ReturnType<typeof vi.fn>).mockReturnValue(sb);

    const ctx = await requireAdmin(makeReq('tok'));
    expect(ctx.profile.role).toBe('admin');
  });

  it('requireAgent accepts both agent and admin roles', async () => {
    const sbAgent = createMockSupabase({
      user: { id: 'agent-1' },
      profile: { id: 'agent-1', username: 'bob', role: 'agent', status: 'active' },
    });
    (getSupabaseAdminClient as ReturnType<typeof vi.fn>).mockReturnValue(sbAgent);
    const ctxAgent = await requireAgent(makeReq('tok'));
    expect(ctxAgent.profile.role).toBe('agent');

    const sbAdmin = createMockSupabase({ user: { id: 'admin-1' }, profile: ADMIN });
    (getSupabaseAdminClient as ReturnType<typeof vi.fn>).mockReturnValue(sbAdmin);
    const ctxAdmin = await requireAgent(makeReq('tok'));
    expect(ctxAdmin.profile.role).toBe('admin');
  });

  it('throws SUPABASE_UNCONFIGURED when admin client is null', async () => {
    (getSupabaseAdminClient as ReturnType<typeof vi.fn>).mockReturnValue(null);

    await expect(requireUser(makeReq('tok'))).rejects.toMatchObject({
      code: 'SUPABASE_UNCONFIGURED',
      statusCode: 503,
    });
  });

  it('AuthError carries code, message, and statusCode', () => {
    const e = new AuthError('FORBIDDEN', 'Nope', 403);
    expect(e.code).toBe('FORBIDDEN');
    expect(e.statusCode).toBe(403);
    expect(e.message).toBe('Nope');
  });
});
