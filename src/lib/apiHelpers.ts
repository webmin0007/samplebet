import { NextResponse } from 'next/server';
import { getCasinoProvider } from '@/lib/providers/casino';
import { getSupabaseAdminClient } from '@/lib/supabase/server';

export interface ParsedWebhook<T> {
  ok: boolean;
  payload?: T;
  errorResponse?: NextResponse;
}

/**
 * Reads the request body once, checks the aggregator signature via the configured
 * casino provider, and parses JSON. Used by all /api/wallet/* seamless endpoints.
 */
export async function parseSignedWebhook<T>(req: Request): Promise<ParsedWebhook<T>> {
  let rawBody = '';
  try {
    rawBody = await req.text();
  } catch {
    return {
      ok: false,
      errorResponse: NextResponse.json(
        { success: false, code: 'INVALID_BODY', message: 'Unable to read request body' },
        { status: 400 }
      ),
    };
  }

  const signature = req.headers.get('x-signature') || req.headers.get('x-hub-signature-256');
  const casino = getCasinoProvider();
  if (!casino.verifyCallback(rawBody, signature)) {
    return {
      ok: false,
      errorResponse: NextResponse.json(
        { success: false, code: 'INVALID_SIGNATURE', message: 'Webhook signature mismatch' },
        { status: 401 }
      ),
    };
  }

  try {
    const payload = JSON.parse(rawBody) as T;
    return { ok: true, payload };
  } catch {
    return {
      ok: false,
      errorResponse: NextResponse.json(
        { success: false, code: 'INVALID_JSON', message: 'Invalid JSON payload' },
        { status: 400 }
      ),
    };
  }
}

export function requireAdminClient() {
  return getSupabaseAdminClient();
}
