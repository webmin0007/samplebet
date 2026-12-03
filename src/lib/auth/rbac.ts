import type { SupabaseClient, User } from '@supabase/supabase-js';
import { getSupabaseAdminClient } from '@/lib/supabase/server';

export type UserRole = 'user' | 'agent' | 'master' | 'admin' | 'super_admin';
export type UserStatus = 'active' | 'suspended' | 'blocked';

const ROLE_LEVEL: Record<UserRole, number> = {
  super_admin: 5,
  admin: 4,
  master: 3,
  agent: 2,
  user: 1,
};

export function roleLevel(r: string): number {
  return (ROLE_LEVEL as Record<string, number>)[r] ?? 0;
}

export interface AuthenticatedProfile {
  id: string;
  username: string;
  role: UserRole;
  status: UserStatus;
  full_name: string | null;
  email: string | null;
  parent_id?: string | null;
  credit_balance?: number;
  commission_pct?: number;
}

export interface AuthenticatedContext {
  user: User;
  profile: AuthenticatedProfile;
  supabase: SupabaseClient;
  accessToken: string;
}

export class AuthError extends Error {
  code: 'NO_SESSION' | 'INVALID_TOKEN' | 'PROFILE_MISSING' | 'FORBIDDEN' | 'BLOCKED' | 'SUPABASE_UNCONFIGURED';
  statusCode: number;

  constructor(
    code: AuthError['code'],
    message: string,
    statusCode: number
  ) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.get('authorization');
  if (!header?.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

export async function resolveAuth(req: Request): Promise<AuthenticatedContext> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    throw new AuthError(
      'SUPABASE_UNCONFIGURED',
      'Supabase is not configured on the server',
      503
    );
  }

  const token = extractBearerToken(req);
  if (!token) {
    throw new AuthError('NO_SESSION', 'Missing Authorization bearer token', 401);
  }

  const { data: userRes, error: userErr } = await supabase.auth.getUser(token);
  if (userErr || !userRes?.user) {
    throw new AuthError('INVALID_TOKEN', 'Invalid or expired session', 401);
  }

  const { data: profile, error: profileErr } = await supabase
    .from('profiles')
    .select('id, username, role, status, full_name, email, parent_id, credit_balance, commission_pct')
    .eq('id', userRes.user.id)
    .single();

  if (profileErr || !profile) {
    throw new AuthError('PROFILE_MISSING', 'Profile not provisioned for this account', 404);
  }

  if (profile.status === 'blocked') {
    throw new AuthError('BLOCKED', 'Account is blocked', 403);
  }

  return {
    user: userRes.user,
    profile: profile as AuthenticatedProfile,
    supabase,
    accessToken: token,
  };
}

export async function requireUser(req: Request): Promise<AuthenticatedContext> {
  const ctx = await resolveAuth(req);
  if (ctx.profile.status === 'suspended') {
    throw new AuthError('FORBIDDEN', 'Account is suspended', 403);
  }
  return ctx;
}

export async function requireAgent(req: Request): Promise<AuthenticatedContext> {
  const ctx = await resolveAuth(req);
  if (roleLevel(ctx.profile.role) < ROLE_LEVEL.agent) {
    throw new AuthError('FORBIDDEN', 'Agent or higher role required', 403);
  }
  return ctx;
}

export async function requireMaster(req: Request): Promise<AuthenticatedContext> {
  const ctx = await resolveAuth(req);
  if (roleLevel(ctx.profile.role) < ROLE_LEVEL.master) {
    throw new AuthError('FORBIDDEN', 'Master or higher role required', 403);
  }
  return ctx;
}

export async function requireAdmin(req: Request): Promise<AuthenticatedContext> {
  const ctx = await resolveAuth(req);
  if (roleLevel(ctx.profile.role) < ROLE_LEVEL.admin) {
    throw new AuthError('FORBIDDEN', 'Admin or higher role required', 403);
  }
  return ctx;
}

export async function requireSuperAdmin(req: Request): Promise<AuthenticatedContext> {
  const ctx = await resolveAuth(req);
  if (ctx.profile.role !== 'super_admin') {
    throw new AuthError('FORBIDDEN', 'Super admin role required', 403);
  }
  return ctx;
}
