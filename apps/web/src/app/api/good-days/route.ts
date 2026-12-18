import { NextResponse } from 'next/server';
import { z } from 'zod';

import { engineMuhurtam } from '@/lib/engine';
import { placeById } from '@/lib/places';
import { ACTIVITIES, type GoodDaysPayload } from '@/lib/muhurtam-types';
import { engineLimit } from '@/lib/server/guard';

export const dynamic = 'force-dynamic';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const Body = z
  .object({
    birth: z.object({
      date: isoDate,
      time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/),
      placeId: z.number().int().positive(),
      fold: z.union([z.literal(0), z.literal(1)]).nullish(),
    }).strict(),
    /** First day to search. */
    start: isoDate,
    days: z.number().int().min(1).max(180).default(60),
    /** Where the event happens (for sunrise, Rahu kalam etc.). */
    cityId: z.number().int().positive(),
    activity: z.enum(ACTIVITIES).nullish(),
  })
  .strict();

/** POST /api/good-days (decision D29): birth details + place + range -> personal good days. Never logs the body. */
export async function POST(req: Request) {
  const limited = await engineLimit(req, 'good-days', 60);
  if (limited) return limited;
  const text = await req.text();
  if (text.length > 1024) return bad('Request too large.');
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return bad('Request body must be JSON.');
  }
  const parsed = Body.safeParse(json);
  if (!parsed.success) return bad('Please check the birth details and the dates.');

  const { birth, start, days, cityId, activity } = parsed.data;
  if (!realDate(birth.date) || !realDate(start)) return bad('That date does not exist.');
  const born = placeById(birth.placeId);
  const city = placeById(cityId);
  if (!born || !city) return bad('Unknown place. Pick one from the list.');

  const result = await engineMuhurtam({
    birth: { date: birth.date, time: birth.time, zone: born.tz, lat: born.lat, lon: born.lon, ...(birth.fold != null ? { fold: birth.fold } : {}) },
    place: { zone: city.tz, lat: city.lat, lon: city.lon },
    start,
    days,
    ...(activity ? { activity } : {}),
  });
  if (!result.ok) return NextResponse.json(result.error, { status: result.status });

  const payload: GoodDaysPayload = { place: { id: city.id, label: city.label }, response: result.data };
  return NextResponse.json(payload, { headers: { 'cache-control': 'no-store' } });
}

function bad(message: string) {
  return NextResponse.json({ error: 'bad_request', message }, { status: 400 });
}

function realDate(iso: string): boolean {
  const d = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso;
}
