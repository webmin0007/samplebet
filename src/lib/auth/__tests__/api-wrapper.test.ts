import { describe, expect, it, vi, beforeEach } from 'vitest';
import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/api-wrapper';
import { AuthError } from '@/lib/auth/rbac';

vi.mock('@/lib/auth/rbac', async () => {
  const actual = await vi.importActual<typeof import('@/lib/auth/rbac')>('@/lib/auth/rbac');
  return {
    ...actual,
    requireUser: vi.fn(),
    requireAdmin: vi.fn(),
    requireAgent: vi.fn(),
  };
});

import { requireAdmin, requireUser } from '@/lib/auth/rbac';

describe('withAuth', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('calls requireAdmin when options.role is admin', async () => {
    (requireAdmin as ReturnType<typeof vi.fn>).mockResolvedValue({
      user: { id: 'u1' },
      profile: { role: 'admin' },
      supabase: {},
      accessToken: 't',
    });

    const handler = withAuth(async () => NextResponse.json({ ok: true }), { role: 'admin' });
    const res = await handler(new Request('http://localhost'));
    expect(res.status).toBe(200);
    expect(requireAdmin).toHaveBeenCalled();
    expect(requireUser).not.toHaveBeenCalled();
  });

  it('maps AuthError to the correct HTTP status with code + message body', async () => {
    (requireUser as ReturnType<typeof vi.fn>).mockRejectedValue(
      new AuthError('FORBIDDEN', 'Blocked', 403)
    );
    const handler = withAuth(async () => NextResponse.json({ ok: true }));
    const res = await handler(new Request('http://localhost'));
    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body).toMatchObject({ success: false, code: 'FORBIDDEN', message: 'Blocked' });
  });

  it('maps generic errors to 500', async () => {
    (requireUser as ReturnType<typeof vi.fn>).mockResolvedValue({
      user: { id: 'u1' },
      profile: { role: 'user' },
      supabase: {},
      accessToken: 't',
    });

    const handler = withAuth(async () => {
      throw new Error('boom');
    });
    const res = await handler(new Request('http://localhost'));
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body).toMatchObject({ success: false, code: 'INTERNAL_ERROR', message: 'boom' });
  });

  it('forwards params and req to the handler', async () => {
    (requireUser as ReturnType<typeof vi.fn>).mockResolvedValue({
      user: { id: 'u1' },
      profile: { role: 'user' },
      supabase: {},
      accessToken: 't',
    });

    const spy = vi.fn(async () => NextResponse.json({ ok: true }));
    const handler = withAuth<{ id: string }>(spy);
    const req = new Request('http://localhost/api/bets/abc');
    await handler(req, { params: { id: 'abc' } });

    expect(spy).toHaveBeenCalledWith(
      expect.objectContaining({
        req,
        params: { id: 'abc' },
        ctx: expect.objectContaining({ user: { id: 'u1' } }),
      })
    );
  });
});
