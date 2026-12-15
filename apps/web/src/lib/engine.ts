import { optionalEnv } from './env';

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
