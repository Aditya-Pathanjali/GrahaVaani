// Server-only. Shared checks for the account routes: same-origin, body size, rate limits.
import { NextResponse } from 'next/server';
import type { z } from 'zod';

import { one, run } from './db';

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

/**
 * The visitor's IP for rate limits. Only a header the host itself sets can be trusted: the first
 * X-Forwarded-For entry is whatever the visitor typed. TRUSTED_IP_HEADER names the host's header
 * (e.g. cf-connecting-ip behind Cloudflare); on Vercel x-real-ip is used; otherwise the last
 * X-Forwarded-For entry, which the nearest proxy added.
 */
export function clientIp(req: Request): string {
  const h = req.headers;
  const named = process.env.TRUSTED_IP_HEADER?.trim().toLowerCase();
  if (named) return h.get(named)?.split(',')[0]?.trim() || 'unknown';
  if (process.env.VERCEL) return h.get('x-real-ip')?.trim() || h.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const hops = h.get('x-forwarded-for')?.split(',').map((x) => x.trim()).filter(Boolean) ?? [];
  return hops[hops.length - 1] || 'local';
}

/**
 * Per-IP hourly limit for routes that run the chart engine, so one visitor cannot flood it.
 * If the database is down the reading still works (fails open): readings need no account.
 */
export async function engineLimit(req: Request, name: string, perHour: number): Promise<Response | null> {
  try {
    if (await allow(`engine:${name}:${clientIp(req)}`, perHour, 3600)) return null;
  } catch {
    return null;
  }
  return fail(429, 'slow_down', 'Too many requests for now. Please try again in a while.');
}

/**
 * Fixed-window limit kept in the database, so it survives restarts and is shared by every
 * server (requirements §10.4). One atomic statement per hit.
 * Resolves false once `key` has been hit more than `limit` times in `windowSec`.
 */
export async function allow(key: string, limit: number, windowSec: number): Promise<boolean> {
  if (Math.random() < 1 / 200) void sweep();
  const row = await one<{ count: number }>(
    `INSERT INTO rate_limits AS r (key, count, window_start) VALUES ($1, 1, now())
     ON CONFLICT (key) DO UPDATE SET
       count = CASE WHEN r.window_start < now() - make_interval(secs => $2) THEN 1 ELSE r.count + 1 END,
       window_start = CASE WHEN r.window_start < now() - make_interval(secs => $2) THEN now() ELSE r.window_start END
     RETURNING count`,
    [key, windowSec],
  );
  return (row?.count ?? 1) <= limit;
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

/**
 * Clean-up, run now and then by allow(): old rate-limit windows, expired sessions and spent email
 * links. Errors are ignored; the next sweep tries again.
 */
async function sweep(): Promise<void> {
  try {
    await run("DELETE FROM rate_limits WHERE window_start < now() - interval '1 day'");
    await run('DELETE FROM sessions WHERE expires_at < now()');
    await run('DELETE FROM email_tokens WHERE expires_at < now() OR used_at IS NOT NULL');
    await run("DELETE FROM contact_messages WHERE created_at < now() - interval '180 days'");
  } catch {
    // ignored
  }
}
