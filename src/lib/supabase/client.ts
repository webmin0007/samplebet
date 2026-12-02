import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { envConfig, isSupabaseConfigured } from '@/lib/env';

let browserClient: SupabaseClient | null = null;

/**
 * Returns a singleton Supabase browser client using cookie-based session storage.
 * Cookies are visible to both client and middleware, so sessions survive page
 * reloads and the auth middleware can gate routes without a flash of /login.
 */
export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) {
    return null;
  }

  if (!browserClient) {
    browserClient = createBrowserClient(envConfig.supabaseUrl, envConfig.supabaseAnonKey, {
      cookieOptions: {
        // 15 days in seconds — session rolls forward on activity, expires after inactivity
        maxAge: 60 * 60 * 24 * 15,
        sameSite: 'lax',
        secure: typeof window !== 'undefined' && window.location.protocol === 'https:',
      },
      realtime: {
        params: { eventsPerSecond: 10 },
      },
    });
  }

  return browserClient;
}
