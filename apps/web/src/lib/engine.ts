import { createHmac } from 'node:crypto';

import type { ChartApiError, ChartResponse } from './chart-types';
import type { MatchResponse } from './match-types';
import { optionalEnv } from './env';
import type { PanchangResponse } from './panchang-types';
import type { MuhurtamResponse } from './muhurtam-types';
import type { TodayResponse } from './today-types';

/**
 * Server-only client for the private jyotish engine. Requests are signed with HMAC-SHA256 when
 * ENGINE_SIGNING_SECRET is set (requirements §4 E12, decision D27); the engine checks the same secret.
 * Types generated from the engine's OpenAPI spec arrive in Phase 3.
 */
const DEFAULT_ENGINE_URL = 'http://127.0.0.1:8787';

export function engineUrl(): string {
  return optionalEnv('ENGINE_URL') ?? DEFAULT_ENGINE_URL;
}

export async function engineHealth(timeoutMs = 2000): Promise<'ok' | 'unreachable'> {
  try {
    const res = await fetch(`${engineUrl()}/v1/health`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(timeoutMs),
    });
    return res.ok ? 'ok' : 'unreachable';
  } catch {
    return 'unreachable';
  }
}

export type ChartRequest = {
  date: string;
  time: string;
  zone: string;
  lat: number;
  lon: number;
  today: string;
  fold?: 0 | 1;
};

export type EngineResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; error: ChartApiError & { partner?: 'A' | 'B' } };

/** POST /v1/chart. Never logs the request: it is birth data (requirements §10.8). */
export function engineChart(req: ChartRequest): Promise<EngineResult<ChartResponse>> {
  return enginePost<ChartResponse>('/v1/chart', req, 30_000);
}

type BirthIn = { date: string; time: string; zone: string; lat: number; lon: number; fold?: 0 | 1 };
export type PartnerIn =
  | { gender: 'male' | 'female' | 'other'; birth: BirthIn }
  | { gender: 'male' | 'female' | 'other'; moon: { nakshatra: string; pada: number } };

/** POST /v1/compatibility (decision D14). */
export function engineCompatibility(
  req: { a: PartnerIn; b: PartnerIn; today: string },
): Promise<EngineResult<MatchResponse>> {
  return enginePost<MatchResponse>('/v1/compatibility', req, 60_000);
}

/** POST /v1/panchang (decision D15): a date and a place, no personal data. */
export function enginePanchang(
  req: { date: string; zone: string; lat: number; lon: number },
): Promise<EngineResult<PanchangResponse>> {
  return enginePost<PanchangResponse>('/v1/panchang', req, 15_000);
}

type PlaceIn = { zone: string; lat: number; lon: number };

/** POST /v1/today (decision D16): birth details plus the day and the city. Never logged. */
export function engineToday(
  req: { birth: BirthIn; day: string; place: PlaceIn },
): Promise<EngineResult<TodayResponse>> {
  return enginePost<TodayResponse>('/v1/today', req, 30_000);
}

/** POST /v1/muhurtam (decision D29): birth details, the event's place and a date range. Never logged. */
export function engineMuhurtam(
  req: { birth: BirthIn; place: PlaceIn; start: string; days: number; activity?: string },
): Promise<EngineResult<MuhurtamResponse>> {
  return enginePost<MuhurtamResponse>('/v1/muhurtam', req, 60_000);
}

/** Headers proving the request comes from this app: see services/jyotish-engine/src/jyotish/api/signing.py. */
function signedHeaders(method: string, path: string, body: string): Record<string, string> {
  const secret = optionalEnv('ENGINE_SIGNING_SECRET');
  if (!secret) return {};
  const ts = String(Math.floor(Date.now() / 1000));
  const sig = createHmac('sha256', secret).update(`${ts}.${method}.${path}.`).update(body).digest('hex');
  return { 'x-gv-timestamp': ts, 'x-gv-signature': sig };
}

async function enginePost<T>(path: string, req: unknown, timeoutMs: number): Promise<EngineResult<T>> {
  let res: Response;
  const payload = JSON.stringify(req);
  try {
    res = await fetch(`${engineUrl()}${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...signedHeaders('POST', path, payload) },
      body: payload,
      cache: 'no-store',
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch {
    return {
      ok: false,
      status: 503,
      error: { error: 'engine_unreachable', message: 'The chart engine is not running. Please try again shortly.' },
    };
  }
  const body: unknown = await res.json().catch(() => null);
  if (res.ok) return { ok: true, data: body as T };

  const detail = (body as { detail?: unknown } | null)?.detail;
  if (detail && typeof detail === 'object' && 'error' in detail) {
    return { ok: false, status: res.status, error: detail as ChartApiError & { partner?: 'A' | 'B' } };
  }
  return {
    ok: false,
    status: res.status === 422 ? 400 : 502,
    error: { error: 'engine_error', message: 'The chart could not be computed for these details.' },
  };
}
