import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getServerEnv, isSupabaseConfigured } from '@/lib/env';

/**
 * Server-side Supabase Admin client using SUPABASE_SERVICE_ROLE_KEY.
 * Used exclusively inside Next.js API routes (/api/wallet/*, /api/bets, etc.)
 * to run atomic wallet RPCs and verify user sessions cleanly without RLS blocking webhooks.
 */
export function getSupabaseAdminClient(): SupabaseClient | null {
  const { supabaseUrl, supabaseServiceRoleKey } = getServerEnv();
  if (!isSupabaseConfigured() || !supabaseServiceRoleKey) {
    return null;
  }

  return createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Helper to resolve authenticated user ID from an Authorization Bearer token
 * passed from client components when calling backend API routes.
 */
export async function getUserFromAuthHeader(authHeader: string | null) {
  const admin = getSupabaseAdminClient();
  if (!admin || !authHeader?.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.slice(7).trim();
  if (!token) return null;

  const { data, error } = await admin.auth.getUser(token);
  if (error || !data?.user) {
    return null;
  }
  return data.user;
}
