// Server-only. Shared checks for the account routes: same-origin, body size, rate limits.
import { NextResponse } from 'next/server';
import type { z } from 'zod';

import { db, now } from './db';

/** CSRF defence for cookie auth (requirements §10.10): mutating requests must come from this site. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return req.headers.get('sec-fetch-site') === 'same-origin';
  try {
    return new URL(origin).host === req.headers.get('host');
  } catch {
    return false;
  }
}

export function clientIp(req: Request): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'local';
}

/**
 * Fixed-window limit kept in the database, so it survives restarts (requirements §10.4).
 * Returns false once `key` has been hit more than `limit` times in `windowSec`.
 */
export function allow(key: string, limit: number, windowSec: number): boolean {
  const t = now();
  const row = db().prepare('SELECT count, window_start FROM rate_limits WHERE key = ?').get(key) as
    | { count: number; window_start: number } | undefined;
  if (!row || t - row.window_start > windowSec * 1000) {
    db().prepare('INSERT OR REPLACE INTO rate_limits (key, count, window_start) VALUES (?, 1, ?)').run(key, t);
    return true;
  }
  db().prepare('UPDATE rate_limits SET count = count + 1 WHERE key = ?').run(key);
  return row.count + 1 <= limit;
}

export function fail(status: number, error: string, message: string) {
  return NextResponse.json({ error, message }, { status, headers: { 'cache-control': 'no-store' } });
}

export function ok(body: unknown = { ok: true }) {
  return NextResponse.json(body, { headers: { 'cache-control': 'no-store' } });
}

/**
 * Same-origin check, 4 KB cap and schema validation for a JSON body. Never logs the body.
 * Returns the parsed data, or the response to send.
 */
export async function readBody<S extends z.ZodType>(req: Request, schema: S, maxBytes = 4096):
  Promise<{ data: z.infer<S> } | { response: NextResponse }> {
  if (!sameOrigin(req)) return { response: fail(403, 'forbidden', 'Request blocked.') };
  const text = await req.text();
  if (text.length > maxBytes) return { response: fail(413, 'too_large', 'Request too large.') };
  let json: unknown;
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    return { response: fail(400, 'bad_request', 'Request body must be JSON.') };
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) return { response: fail(400, 'bad_request', parsed.error.issues[0]?.message ?? 'Please check the form.') };
  return { data: parsed.data };
}
