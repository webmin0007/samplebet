import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { envConfig, isSupabaseConfigured } from '@/lib/env';

let browserClient: SupabaseClient | null = null;

/**
 * Returns a singleton Supabase browser client if valid credentials are configured
 * in `.env.local`, or `null` when running in offline/demo mode.
 */
export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) {
    return null;
  }

  if (!browserClient) {
    browserClient = createClient(envConfig.supabaseUrl, envConfig.supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    });
  }

  return browserClient;
}
