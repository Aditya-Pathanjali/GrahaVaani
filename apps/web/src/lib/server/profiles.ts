// Server-only. Saved birth profiles (decision D18), each with one or more chart versions (D26).
// Everything personal, every chart version included, is encrypted at rest;
// only the owner id, the default flag and timestamps are stored in the clear.
import { z } from 'zod';

import { placeById } from '@/lib/places';
import type { Birth, ChartVersion, Profile, Relation } from '@/lib/profile-types';
import { MAX_CHARTS, RELATIONS } from '@/lib/profile-types';

import { decryptJson, encryptJson, newId } from './crypto';
import { many, one, run, tx, type Db } from './db';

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

/** Birth details of one more chart version for a profile (decision D26). */
export const ChartInput = z.object({
  label: z.string().trim().min(1, 'Give this chart a name.').max(40, 'The name is too long.'),
  date: isoDate.refine(realDate, 'That date does not exist.'),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/, 'Enter the birth time.'),
  placeId: z.number().int().positive(),
  fold: z.union([z.literal(0), z.literal(1)]).nullish(),
}).strict();
export type ChartInput = z.infer<typeof ChartInput>;

/** What is encrypted in profiles.data. Version 1 (D18) had the birth fields at the top level. */
type Stored = { name: string; relation: Relation; gender: Profile['gender']; charts: ChartVersion[]; activeChart: string };
type StoredV1 = Omit<Profile, 'id' | 'isDefault' | 'charts' | 'activeChart'>;
type Row = { id: string; is_default: boolean; data: string };

const aad = (userId: string, id: string) => `profile:${userId}:${id}`;
const MAIN = 'main';

function birthOf(input: { date: string; time: string; placeId: number; fold?: 0 | 1 | null }): Birth | null {
  const place = placeById(input.placeId);
  if (!place) return null;
  return {
    date: input.date, time: input.time, placeId: place.id, place: place.label,
    lat: place.lat, lon: place.lon, zone: place.tz, fold: input.fold ?? null,
  };
}

function decrypt(userId: string, row: Row): Stored {
  const raw = decryptJson<Stored | StoredV1>(row.data, aad(userId, row.id));
  if ('charts' in raw && Array.isArray(raw.charts) && raw.charts.length) return raw;
  // A profile saved before D26: its one set of birth details becomes the main chart.
  const v1 = raw as StoredV1;
  const { name, relation, gender, ...birth } = v1;
  return { name, relation, gender, charts: [{ id: MAIN, label: '', ...birth }], activeChart: MAIN };
}

/** The profile as the owner sees it: the chart in use is copied to the top level, so every page reads it as before. */
function view(id: string, isDefault: boolean, s: Stored): Profile {
  const active = s.charts.find((c) => c.id === s.activeChart) ?? s.charts[0];
  const { id: _cid, label: _label, ...birth } = active;
  return { id, isDefault, name: s.name, relation: s.relation, gender: s.gender, ...birth, charts: s.charts, activeChart: active.id };
}

const toProfile = (userId: string, row: Row): Profile => view(row.id, row.is_default, decrypt(userId, row));

export async function listProfiles(userId: string): Promise<Profile[]> {
  const rows = await many<Row>(
    'SELECT id, is_default, data FROM profiles WHERE user_id = $1 ORDER BY is_default DESC, created_at', [userId]);
  return rows.map((r) => toProfile(userId, r));
}

export async function getProfile(userId: string, id: string, via?: Db): Promise<Profile | null> {
  const row = await one<Row>('SELECT id, is_default, data FROM profiles WHERE user_id = $1 AND id = $2', [userId, id], via);
  return row ? toProfile(userId, row) : null;
}

export type SaveResult = { ok: true; profile: Profile } | { ok: false; error: 'place' | 'limit' | 'missing' | 'last' };

export async function createProfile(userId: string, input: ProfileInput): Promise<SaveResult> {
  const birth = birthOf(input);
  if (!birth) return { ok: false, error: 'place' };
  const stored: Stored = {
    name: input.name, relation: input.relation, gender: input.gender,
    charts: [{ id: MAIN, label: '', ...birth }], activeChart: MAIN,
  };
  return tx(async (c) => {
    // Lock the user's row so two saves at once cannot both pass the limit or both become the default.
    await run('SELECT 1 FROM users WHERE id = $1 FOR UPDATE', [userId], c);
    const { n } = (await one<{ n: number }>('SELECT COUNT(*)::int AS n FROM profiles WHERE user_id = $1', [userId], c))!;
    if (n >= MAX_PROFILES) return { ok: false, error: 'limit' } as const;
    const id = newId();
    const makeDefault = n === 0 || input.isDefault === true;
    if (makeDefault) await run('UPDATE profiles SET is_default = false WHERE user_id = $1', [userId], c);
    await run('INSERT INTO profiles (id, user_id, is_default, data) VALUES ($1, $2, $3, $4)',
      [id, userId, makeDefault, encryptJson(stored, aad(userId, id))], c);
    return { ok: true, profile: view(id, makeDefault, stored) } as const;
  });
}

/**
 * Reads a profile under a row lock, lets `change` edit it, and saves it again: the shared path
 * for editing, and for adding, switching or removing chart versions.
 */
async function modify(
  userId: string, id: string,
  change: (s: Stored) => Stored | 'place' | 'limit' | 'missing' | 'last',
  after?: (c: Db) => Promise<unknown>,
): Promise<SaveResult> {
  return tx(async (c) => {
    const row = await one<Row>('SELECT id, is_default, data FROM profiles WHERE user_id = $1 AND id = $2 FOR UPDATE', [userId, id], c);
    if (!row) return { ok: false, error: 'missing' } as const;
    const next = change(decrypt(userId, row));
    if (typeof next === 'string') return { ok: false, error: next } as const;
    await run('UPDATE profiles SET data = $1, updated_at = now() WHERE id = $2', [encryptJson(next, aad(userId, id)), id], c);
    if (after) await after(c);
    return { ok: true, profile: (await getProfile(userId, id, c))! } as const;
  });
}

/** Edits the person's details and the birth details of the chart in use; other chart versions stay as they are. */
export function updateProfile(userId: string, id: string, input: ProfileInput): Promise<SaveResult> {
  const birth = birthOf(input);
  if (!birth) return Promise.resolve({ ok: false, error: 'place' });
  return modify(userId, id, (s) => ({
    ...s, name: input.name, relation: input.relation, gender: input.gender,
    charts: s.charts.map((ch) => (ch.id === s.activeChart ? { ...ch, ...birth } : ch)),
  }), input.isDefault ? (c) => setDefault(userId, id, c) : undefined);
}

/** Adds another chart version (e.g. another birth time) and switches the profile to it. */
export function addChart(userId: string, id: string, input: ChartInput): Promise<SaveResult> {
  const birth = birthOf(input);
  if (!birth) return Promise.resolve({ ok: false, error: 'place' });
  return modify(userId, id, (s) => {
    if (s.charts.length >= MAX_CHARTS) return 'limit';
    const chartId = newId();
    return { ...s, charts: [...s.charts, { id: chartId, label: input.label, ...birth }], activeChart: chartId };
  });
}

/** Switches which chart version the profile shows. */
export function switchChart(userId: string, id: string, chartId: string): Promise<SaveResult> {
  return modify(userId, id, (s) => (s.charts.some((ch) => ch.id === chartId) ? { ...s, activeChart: chartId } : 'missing'));
}

/** Removes a chart version; the last one cannot be removed (delete the profile instead). */
export function removeChart(userId: string, id: string, chartId: string): Promise<SaveResult> {
  return modify(userId, id, (s) => {
    if (!s.charts.some((ch) => ch.id === chartId)) return 'missing';
    if (s.charts.length === 1) return 'last';
    const charts = s.charts.filter((ch) => ch.id !== chartId);
    return { ...s, charts, activeChart: s.activeChart === chartId ? charts[0].id : s.activeChart };
  });
}

export async function setDefault(userId: string, id: string, via?: Db): Promise<boolean> {
  const changed = await run(
    `UPDATE profiles SET is_default = (id = $1)
     WHERE user_id = $2 AND EXISTS (SELECT 1 FROM profiles WHERE user_id = $2 AND id = $1)`,
    [id, userId], via);
  return changed > 0;
}

/** Deletes a profile; if it was the default, the oldest remaining one becomes the default. */
export async function deleteProfile(userId: string, id: string): Promise<boolean> {
  return tx(async (c) => {
    const removed = await run('DELETE FROM profiles WHERE user_id = $1 AND id = $2', [userId, id], c);
    if (removed === 0) return false;
    const hasDefault = await one('SELECT 1 FROM profiles WHERE user_id = $1 AND is_default', [userId], c);
    if (!hasDefault) {
      await run(`UPDATE profiles SET is_default = true WHERE id =
        (SELECT id FROM profiles WHERE user_id = $1 ORDER BY created_at LIMIT 1)`, [userId], c);
    }
    return true;
  });
}

function realDate(iso: string): boolean {
  const d = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso && iso >= '1800-01-01' && iso <= '2100-12-31';
}
