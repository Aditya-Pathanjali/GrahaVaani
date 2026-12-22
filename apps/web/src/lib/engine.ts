import { createHmac } from 'node:crypto';

import type { ChartApiError, ChartResponse } from './chart-types';
import type { MatchResponse } from './match-types';
import { optionalEnv } from './env';
import type { PanchangResponse } from './panchang-types';
import type { MuhurtamResponse, TogetherResponse } from './muhurtam-types';
import type { AreaId } from './predictions-types';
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

/** POST /v1/predictions or /v1/predictions/{area} (decision D31). Never logged: it is birth data. */
export function enginePredictions(
  req: ChartRequest & { gender?: 'male' | 'female' | 'other'; when_from?: string; when_to?: string }, area: AreaId | null,
): Promise<EngineResult<unknown>> {
  return enginePost<unknown>(area ? `/v1/predictions/${area}` : '/v1/predictions', req, 60_000);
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

/** POST /v1/muhurtam/together: two to four people's birth details; good only where it is good for all. Never logged. */
export function engineMuhurtamTogether(
  req: { births: BirthIn[]; place: PlaceIn; start: string; days: number },
): Promise<EngineResult<TogetherResponse>> {
  return enginePost<TogetherResponse>('/v1/muhurtam/together', req, 90_000);
}

/** Headers proving the request comes from this app: see services/jyotish-engine/src/jyotish/api/signing.py. */
function signedHeaders(method: string, path: string, body: string): Record<string, string> {
  const secret = optionalEnv('ENGINE_SIGNING_SECRET');
  if (!secret) return {};
  const ts = String(Math.floor(Date.now() / 1000));
  const sig = createHmac('sha256', secret).update(`${ts}.${method}.${path}.`).update(body).digest('hex');
  return { 'x-gv-timestamp': ts, 'x-gv-signature': sig };
}

/** How long to wait for a sleeping engine (Render's free plan sleeps when idle and takes up to a minute to wake). */
const WAKE_MS = 70_000;
const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Polls the engine's health until it answers, or gives up after WAKE_MS. */
async function waitUntilAwake(): Promise<boolean> {
  const deadline = Date.now() + WAKE_MS;
  while (Date.now() < deadline) {
    if (await engineHealth(Math.max(1000, deadline - Date.now())) === 'ok') return true;
    await pause(2000);
  }
  return false;
}

type Attempt = { res: Response; body: unknown } | 'timeout' | 'refused';

async function attempt(path: string, payload: string, timeoutMs: number): Promise<Attempt> {
  try {
    // Signed on every attempt: the engine refuses old timestamps.
    const res = await fetch(`${engineUrl()}${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...signedHeaders('POST', path, payload) },
      body: payload,
      cache: 'no-store',
      signal: AbortSignal.timeout(timeoutMs),
    });
    return { res, body: await res.json().catch(() => null) };
  } catch (e) {
    return e instanceof Error && e.name === 'TimeoutError' ? 'timeout' : 'refused';
  }
}

function engineDetail(body: unknown): (ChartApiError & { partner?: 'A' | 'B' }) | null {
  const detail = (body as { detail?: unknown } | null)?.detail;
  return detail && typeof detail === 'object' && 'error' in detail ? detail as ChartApiError & { partner?: 'A' | 'B' } : null;
}

/** A 502/503/504 that the engine did not write comes from its host, while the engine is asleep or restarting. */
function hostError(a: Attempt): boolean {
  return typeof a === 'object' && [502, 503, 504].includes(a.res.status) && !engineDetail(a.body);
}

async function enginePost<T>(path: string, req: unknown, timeoutMs: number): Promise<EngineResult<T>> {
  const payload = JSON.stringify(req);
  let a = await attempt(path, payload, timeoutMs);
  // Engine calls only compute, so repeating one is safe. A long search that timed out is not repeated.
  if (hostError(a) || (a === 'timeout' && timeoutMs < 60_000)) {
    if (await waitUntilAwake()) a = await attempt(path, payload, timeoutMs);
  }
  if (a === 'refused') {
    return {
      ok: false,
      status: 503,
      error: { error: 'engine_unreachable', message: 'The chart engine is not running. Please try again shortly.' },
    };
  }
  if (a === 'timeout' || hostError(a)) {
    return {
      ok: false,
      status: 503,
      error: { error: 'engine_unreachable', message: 'The chart engine is starting up or busy. Please try again in a minute.' },
    };
  }
  const { res, body } = a;
  if (res.ok) return { ok: true, data: body as T };
  const detail = engineDetail(body);
  if (detail) return { ok: false, status: res.status, error: detail };
  return {
    ok: false,
    status: res.status === 422 ? 400 : 502,
    error: { error: 'engine_error', message: 'The chart could not be computed for these details.' },
  };
}
