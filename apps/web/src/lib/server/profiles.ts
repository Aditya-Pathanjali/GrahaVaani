// Server-only. Saved birth profiles (decision D18). Everything personal is encrypted at rest;
// only the owner id, the default flag and timestamps are stored in the clear.
import { z } from 'zod';

import { placeById } from '@/lib/places';
import type { Profile } from '@/lib/profile-types';
import { RELATIONS } from '@/lib/profile-types';

import { tx } from './accounts';
import { decryptJson, encryptJson, newId } from './crypto';
import { db, now } from './db';

export const MAX_PROFILES = 20;

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Enter the date of birth.');

export const ProfileInput = z.object({
  name: z.string().trim().min(1, 'Enter a name.').max(40, 'The name is too long.'),
  relation: z.enum(RELATIONS),
  gender: z.enum(['male', 'female', 'other']),
  date: isoDate.refine(realDate, 'That date does not exist.'),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/, 'Enter the birth time.'),
  placeId: z.number().int().positive(),
  fold: z.union([z.literal(0), z.literal(1)]).nullish(),
  isDefault: z.boolean().optional(),
}).strict();
export type ProfileInput = z.infer<typeof ProfileInput>;

type Stored = Omit<Profile, 'id' | 'isDefault'>;
type Row = { id: string; is_default: number; data: string };

const aad = (userId: string, id: string) => `profile:${userId}:${id}`;

function toProfile(userId: string, row: Row): Profile {
  return { id: row.id, isDefault: row.is_default === 1, ...decryptJson<Stored>(row.data, aad(userId, row.id)) };
}

function toStored(input: ProfileInput): Stored | null {
  const place = placeById(input.placeId);
  if (!place) return null;
  return {
    name: input.name, relation: input.relation, gender: input.gender, date: input.date, time: input.time,
    placeId: place.id, place: place.label, lat: place.lat, lon: place.lon, zone: place.tz, fold: input.fold ?? null,
  };
}

export function listProfiles(userId: string): Profile[] {
  const rows = db().prepare('SELECT id, is_default, data FROM profiles WHERE user_id = ? ORDER BY is_default DESC, created_at')
    .all(userId) as Row[];
  return rows.map((r) => toProfile(userId, r));
}

export function getProfile(userId: string, id: string): Profile | null {
  const row = db().prepare('SELECT id, is_default, data FROM profiles WHERE user_id = ? AND id = ?').get(userId, id) as Row | undefined;
  return row ? toProfile(userId, row) : null;
}

export type SaveResult = { ok: true; profile: Profile } | { ok: false; error: 'place' | 'limit' | 'missing' };

export function createProfile(userId: string, input: ProfileInput): SaveResult {
  const stored = toStored(input);
  if (!stored) return { ok: false, error: 'place' };
  return tx(() => {
    const { n } = db().prepare('SELECT COUNT(*) AS n FROM profiles WHERE user_id = ?').get(userId) as { n: number };
    if (n >= MAX_PROFILES) return { ok: false, error: 'limit' } as const;
    const id = newId();
    const makeDefault = n === 0 || input.isDefault === true;
    if (makeDefault) db().prepare('UPDATE profiles SET is_default = 0 WHERE user_id = ?').run(userId);
    const t = now();
    db().prepare('INSERT INTO profiles (id, user_id, is_default, data, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(id, userId, makeDefault ? 1 : 0, encryptJson(stored, aad(userId, id)), t, t);
    return { ok: true, profile: { id, isDefault: makeDefault, ...stored } } as const;
  });
}

export function updateProfile(userId: string, id: string, input: ProfileInput): SaveResult {
  const stored = toStored(input);
  if (!stored) return { ok: false, error: 'place' };
  return tx(() => {
    const res = db().prepare('UPDATE profiles SET data = ?, updated_at = ? WHERE user_id = ? AND id = ?')
      .run(encryptJson(stored, aad(userId, id)), now(), userId, id);
    if (res.changes === 0) return { ok: false, error: 'missing' } as const;
    if (input.isDefault) setDefault(userId, id);
    return { ok: true, profile: getProfile(userId, id)! } as const;
  });
}

export function setDefault(userId: string, id: string): boolean {
  const exists = db().prepare('SELECT 1 FROM profiles WHERE user_id = ? AND id = ?').get(userId, id);
  if (!exists) return false;
  db().prepare('UPDATE profiles SET is_default = CASE WHEN id = ? THEN 1 ELSE 0 END WHERE user_id = ?').run(id, userId);
  return true;
}

/** Deletes a profile; if it was the default, the oldest remaining one becomes the default. */
export function deleteProfile(userId: string, id: string): boolean {
  return tx(() => {
    const res = db().prepare('DELETE FROM profiles WHERE user_id = ? AND id = ?').run(userId, id);
    if (res.changes === 0) return false;
    const hasDefault = db().prepare('SELECT 1 FROM profiles WHERE user_id = ? AND is_default = 1').get(userId);
    if (!hasDefault) {
      db().prepare(`UPDATE profiles SET is_default = 1 WHERE id =
        (SELECT id FROM profiles WHERE user_id = ? ORDER BY created_at LIMIT 1)`).run(userId);
    }
    return true;
  });
}

function realDate(iso: string): boolean {
  const d = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso && iso >= '1800-01-01' && iso <= '2100-12-31';
}
