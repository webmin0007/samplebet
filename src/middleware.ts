import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

const USER_PROTECTED = [
  '/account',
  '/my-bets',
  '/my-profile',
  '/transactions',
  '/stake-settings',
  '/change_password',
  '/account-statement',
  '/turnover_history',
  '/bonus_rewards',
  '/bonus-statement',
  '/profit-loss',
  '/deposit-turnover',
  '/match',
  '/exchange_sports',
  '/casino',
  '/slot-games',
  '/aviator',
  '/responsible-gambling',
];

const ADMIN_PROTECTED = ['/admin'];
const MASTER_PROTECTED = ['/master'];
const AGENT_PROTECTED = ['/agent'];

const INACTIVITY_WINDOW_SECONDS = 60 * 60 * 24 * 15; // 15 days

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const needsUser = USER_PROTECTED.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const needsAdmin = ADMIN_PROTECTED.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const needsMaster = MASTER_PROTECTED.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const needsAgent = AGENT_PROTECTED.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  if (!needsUser && !needsAdmin && !needsMaster && !needsAgent) {
    return NextResponse.next();
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Supabase not configured — fail open so build/preview works
  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.next();
  }

  const response = NextResponse.next({ request: req });

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (cookiesToSet) => {
        cookiesToSet.forEach(({ name, value, options }) => {
          // Roll session cookie forward on every request — resets 15-day inactivity window
          response.cookies.set({
            name,
            value,
            ...options,
            maxAge: INACTIVITY_WINDOW_SECONDS,
          });
        });
      },
    },
  });

  // getSession() reads cookies only (no network call) — fast for hover-prefetch requests.
  // @supabase/ssr auto-refreshes the token when it's about to expire via the cookie adapter.
  const { data: { session } } = await supabase.auth.getSession();
  const user = session?.user ?? null;

  if (!user) {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Role enforcement happens inside the /admin, /master, /agent layouts and their API routes.
  // Middleware only ensures the user is authenticated.
  return response;
}

export const config = {
  matcher: [
    '/account/:path*',
    '/my-bets/:path*',
    '/my-profile/:path*',
    '/transactions/:path*',
    '/stake-settings/:path*',
    '/change_password/:path*',
    '/account-statement/:path*',
    '/turnover_history/:path*',
    '/bonus_rewards/:path*',
    '/bonus-statement/:path*',
    '/profit-loss/:path*',
    '/deposit-turnover/:path*',
    '/match/:path*',
    '/exchange_sports/:path*',
    '/casino/:path*',
    '/slot-games/:path*',
    '/aviator/:path*',
    '/responsible-gambling/:path*',
    '/admin/:path*',
    '/master/:path*',
    '/agent/:path*',
  ],
};
