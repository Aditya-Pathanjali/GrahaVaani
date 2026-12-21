import { NextResponse } from 'next/server';
import { z } from 'zod';

import { engineMuhurtamTogether } from '@/lib/engine';
import { placeById } from '@/lib/places';
import type { TogetherPayload } from '@/lib/muhurtam-types';
import { engineLimit } from '@/lib/server/guard';

export const dynamic = 'force-dynamic';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const Birth = z.object({
  date: isoDate,
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/),
  placeId: z.number().int().positive(),
  fold: z.union([z.literal(0), z.literal(1)]).nullish(),
}).strict();

const Body = z
  .object({
    births: z.array(Birth).min(2).max(4),
    start: isoDate,
    days: z.number().int().min(1).max(180).default(60),
    cityId: z.number().int().positive(),
  })
  .strict();

/** POST /api/good-days/together: 2-4 people + place + range -> days good for every one of them. Never logs the body. */
export async function POST(req: Request) {
  const limited = await engineLimit(req, 'good-days', 60);
  if (limited) return limited;
  const text = await req.text();
  if (text.length > 2048) return bad('Request too large.');
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return bad('Request body must be JSON.');
  }
  const parsed = Body.safeParse(json);
  if (!parsed.success) return bad('Please check the birth details and the dates.');

  const { births, start, days, cityId } = parsed.data;
  if (!realDate(start) || births.some((b) => !realDate(b.date))) return bad('That date does not exist.');
  const city = placeById(cityId);
  const born = births.map((b) => placeById(b.placeId));
  if (!city || born.some((p) => !p)) return bad('Unknown place. Pick one from the list.');

  const result = await engineMuhurtamTogether({
    births: births.map((b, i) => {
      const p = born[i]!;
      return { date: b.date, time: b.time, zone: p.tz, lat: p.lat, lon: p.lon, ...(b.fold != null ? { fold: b.fold } : {}) };
    }),
    place: { zone: city.tz, lat: city.lat, lon: city.lon },
    start,
    days,
  });
  if (!result.ok) return NextResponse.json(result.error, { status: result.status });

  const payload: TogetherPayload = { place: { id: city.id, label: city.label }, response: result.data };
  return NextResponse.json(payload, { headers: { 'cache-control': 'no-store' } });
}

function bad(message: string) {
  return NextResponse.json({ error: 'bad_request', message }, { status: 400 });
}

function realDate(iso: string): boolean {
  const d = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso;
}
