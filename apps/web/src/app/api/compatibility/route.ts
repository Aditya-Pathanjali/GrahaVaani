import { NextResponse } from 'next/server';
import { z } from 'zod';

import { engineCompatibility, type PartnerIn } from '@/lib/engine';
import { NAKSHATRAS, fmtDate, fmtTime } from '@/lib/glossary';
import type { MatchPayload, MatchResponse } from '@/lib/match-types';
import { placeById } from '@/lib/places';
import { engineLimit } from '@/lib/server/guard';

export const dynamic = 'force-dynamic';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const gender = z.enum(['male', 'female', 'other']);

const Partner = z.discriminatedUnion('mode', [
  z.object({
    mode: z.literal('birth'),
    gender,
    date: isoDate,
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/),
    placeId: z.number().int().positive(),
    fold: z.union([z.literal(0), z.literal(1)]).optional(),
  }).strict(),
  z.object({
    mode: z.literal('star'),
    gender,
    nakshatra: z.enum(NAKSHATRAS),
    pada: z.number().int().min(1).max(4),
  }).strict(),
]);

const Body = z
  .object({
    a: Partner,
    b: Partner,
    today: isoDate,
    /** Two-person modules need confirmation that the other person knows (requirements §8). */
    consent: z.literal(true),
    /** Required when a birth date is not given: the age cannot be checked otherwise. */
    adults: z.boolean().optional(),
  })
  .strict();

type PartnerBody = z.infer<typeof Partner>;

function realDate(iso: string): boolean {
  const d = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso;
}

function ageOn(birth: string, today: string): number {
  const [by, bm, bd] = birth.split('-').map(Number);
  const [ty, tm, td] = today.split('-').map(Number);
  return ty - by - (tm < bm || (tm === bm && td < bd) ? 1 : 0);
}

function bad(message: string, status = 400, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ error: 'invalid_input', message, ...extra }, { status });
}

const VARNA_PARIHARA = 'rasi adhipatula balam valla parihara [A]';

/** Replace the engine's graha-varna parihara wording wherever it appears. */
function neutralise(value: unknown): unknown {
  if (typeof value === 'string') return /graha-varna/i.test(value) ? VARNA_PARIHARA : value;
  if (Array.isArray(value)) return value.map(neutralise);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, neutralise(v)]));
  }
  return value;
}

/** Varna may appear only as a number, never as a caste label (requirements §8). */
function stripVarna(res: MatchResponse): MatchResponse {
  const r = structuredClone(res);
  const dropMoon = (m: object | undefined) => {
    if (m) delete (m as Record<string, unknown>).varna;
  };
  dropMoon(r.result.data.A?.moon);
  dropMoon(r.result.data.B?.moon);
  for (const o of r.result.orientations) {
    dropMoon(o.ashtakoota.bride);
    dropMoon(o.ashtakoota.groom);
    const v = o.ashtakoota.kootas.varna as unknown as Record<string, unknown>;
    delete v.bride;
    delete v.groom;
  }
  r.result = neutralise(r.result) as MatchResponse['result'];
  return r;
}

/** POST /api/compatibility: two people -> porutham from the engine. Never logs the body. */
export async function POST(req: Request) {
  const limited = await engineLimit(req, 'match', 150);
  if (limited) return limited;
  const text = await req.text();
  if (text.length > 2048) return bad('Request too large.', 413);

  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return bad('Request body must be JSON.');
  }
  const parsed = Body.safeParse(json);
  if (!parsed.success) {
    const consentMissing = parsed.error.issues.some((i) => i.path[0] === 'consent');
    return bad(
      consentMissing
        ? 'Please confirm that both people know about this match check.'
        : 'Please check both people’s details.',
    );
  }
  const { a, b, today, adults } = parsed.data;
  if (!realDate(today)) return bad('That date does not exist.');

  const people = {} as MatchPayload['people'];
  const engineIn = {} as Record<'A' | 'B', PartnerIn>;
  for (const [key, p] of [['A', a], ['B', b]] as [('A' | 'B'), PartnerBody][]) {
    const who = key === 'A' ? 'Person 1' : 'Person 2';
    if (p.mode === 'star') {
      if (adults !== true) {
        return bad('Please confirm that both people are 18 or older.', 400, { error: 'adults_unconfirmed' });
      }
      engineIn[key] = { gender: p.gender, moon: { nakshatra: p.nakshatra, pada: p.pada } };
      people[key] = { gender: p.gender, summary: `${p.nakshatra} pada ${p.pada} (birth star only)` };
      continue;
    }
    if (!realDate(p.date)) return bad(`${who}: that date does not exist.`);
    // Age gate here as well as in the engine (requirements §8).
    if (ageOn(p.date, today) < 18) {
      return bad('Matching is only for people aged 18 or over.', 400, { error: 'under_18', partner: key });
    }
    const place = placeById(p.placeId);
    if (!place) return bad(`${who}: unknown place. Pick one from the list.`);
    engineIn[key] = {
      gender: p.gender,
      birth: { date: p.date, time: p.time, zone: place.tz, lat: place.lat, lon: place.lon, fold: p.fold },
    };
    people[key] = { gender: p.gender, summary: `${fmtDate(p.date)}, ${fmtTime(p.time)}, ${place.label}` };
  }

  const result = await engineCompatibility({ a: engineIn.A, b: engineIn.B, today });
  if (!result.ok) return NextResponse.json(result.error, { status: result.status });

  const payload: MatchPayload = { people, response: stripVarna(result.data) };
  return NextResponse.json(payload);
}
