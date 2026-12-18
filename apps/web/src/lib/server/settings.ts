// Server-only. A signed-in user's display settings (decision D27), encrypted at rest like profiles:
// the home city says where someone lives.
import { placeById } from '@/lib/places';
import { cleanSettings, type Settings } from '@/lib/settings';

import { decryptJson, encryptJson } from './crypto';
import { one, run } from './db';

const aad = (userId: string) => `settings:${userId}`;

export async function getSettings(userId: string): Promise<Partial<Settings> | null> {
  const row = await one<{ data: string }>('SELECT data FROM user_settings WHERE user_id = $1', [userId]);
  return row ? cleanSettings(decryptJson<unknown>(row.data, aad(userId))) : null;
}

/** Merges `patch` into the saved settings. A home city is looked up again by id, never taken from the browser. */
export async function saveSettings(userId: string, patch: unknown): Promise<Partial<Settings> | 'place'> {
  const clean = cleanSettings(patch);
  if (clean.homePlace) {
    const p = placeById(clean.homePlace.id);
    if (!p) return 'place';
    clean.homePlace = { id: p.id, label: p.label, lat: p.lat, lon: p.lon, tz: p.tz };
  }
  const next = { ...((await getSettings(userId)) ?? {}), ...clean };
  await run(
    `INSERT INTO user_settings (user_id, data) VALUES ($1, $2)
     ON CONFLICT (user_id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`,
    [userId, encryptJson(next, aad(userId))],
  );
  return next;
}
