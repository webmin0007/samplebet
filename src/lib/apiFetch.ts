import { getSupabaseBrowserClient } from '@/lib/supabase/client';

export async function authedFetch(input: RequestInfo, init: RequestInit = {}): Promise<Response> {
  const supabase = getSupabaseBrowserClient();
  let token: string | null = null;
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    token = data.session?.access_token || null;
  }

  const headers = new Headers(init.headers || {});
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (!headers.has('Content-Type') && init.body && typeof init.body === 'string') {
    headers.set('Content-Type', 'application/json');
  }

  return fetch(input, { ...init, headers });
}

export async function authedJson<T>(input: RequestInfo, init: RequestInit = {}): Promise<T> {
  const res = await authedFetch(input, init);
  const body = (await res.json().catch(() => ({}))) as T;
  if (!res.ok) {
    const msg = (body as { message?: string })?.message || `Request failed with ${res.status}`;
    throw new Error(msg);
  }
  return body;
}
