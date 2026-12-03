/** Returns the home dashboard path for a given role. */
export function dashboardFor(role: string): string {
  switch (role) {
    case 'super_admin':
    case 'admin':
      return '/admin/dashboard';
    case 'master':
      return '/master/dashboard';
    case 'agent':
      return '/agent/dashboard';
    default:
      return '/';
  }
}

const PANEL_PREFIXES: Record<string, string> = {
  super_admin: '/admin',
  admin: '/admin',
  master: '/master',
  agent: '/agent',
};

const ALL_PANEL_PATHS = ['/admin', '/master', '/agent'];

/**
 * Returns true when it is safe to redirect a logged-in user to `redirectUrl`.
 * Panel roles (admin/master/agent) may only be redirected to their own panel.
 * Regular users may be redirected anywhere except another panel.
 */
export function isSafeRedirectForRole(redirectUrl: string, role: string): boolean {
  if (!redirectUrl || redirectUrl === '/') return false;
  const prefix = PANEL_PREFIXES[role];
  if (prefix) {
    return redirectUrl.startsWith(prefix);
  }
  return !ALL_PANEL_PATHS.some((p) => redirectUrl.startsWith(p));
}
