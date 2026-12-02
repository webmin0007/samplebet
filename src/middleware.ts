import { NextResponse, type NextRequest } from 'next/server';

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
  // Match & game detail pages — login required to view/bet
  '/match',
  '/exchange_sports',
  '/casino',
  '/slot-games',
  '/aviator',
  '/responsible-gambling',
];

const ADMIN_PROTECTED = ['/admin'];

const SB_PROJECT_REF = (process.env.NEXT_PUBLIC_SUPABASE_URL || '')
  .replace(/^https?:\/\//, '')
  .split('.')[0];

function hasSupabaseSessionCookie(req: NextRequest): boolean {
  if (!SB_PROJECT_REF) return false;
  const cookie = req.cookies.get(`sb-${SB_PROJECT_REF}-auth-token`);
  return Boolean(cookie?.value);
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const needsUser = USER_PROTECTED.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const needsAdmin = ADMIN_PROTECTED.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  if (!needsUser && !needsAdmin) {
    return NextResponse.next();
  }

  if (!hasSupabaseSessionCookie(req)) {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Admin role is validated inside the /admin layout and all /api/admin routes
  // via requireAdmin(); the middleware only gates presence of a session here.
  return NextResponse.next();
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
  ],
};
