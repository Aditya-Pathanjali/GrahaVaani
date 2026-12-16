import type { ChartApiError, ChartResponse } from './chart-types';
import type { MatchResponse } from './match-types';
import { optionalEnv } from './env';
import type { PanchangResponse } from './panchang-types';
import type { TodayResponse } from './today-types';

/**
 * Server-only client for the private jyotish engine. Phase 3 adds HMAC request
 * signing and types generated from the engine's OpenAPI spec (requirements §4 E12).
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

async function enginePost<T>(path: string, req: unknown, timeoutMs: number): Promise<EngineResult<T>> {
  let res: Response;
  try {
    res = await fetch(`${engineUrl()}${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(req),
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
