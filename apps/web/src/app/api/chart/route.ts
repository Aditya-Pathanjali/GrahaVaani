import { NextResponse } from 'next/server';
import { z } from 'zod';

import { engineChart } from '@/lib/engine';
import { placeById } from '@/lib/places';
import { engineLimit } from '@/lib/server/guard';

export const dynamic = 'force-dynamic';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

/** Place comes from the server's own list (by id), never from client coordinates. */
const Body = z
  .object({
    date: isoDate,
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/),
    placeId: z.number().int().positive(),
    today: isoDate,
    fold: z.union([z.literal(0), z.literal(1)]).optional(),
  })
  .strict();

/** 2021-02-30 parses in JS (as 2 March); reject it instead. */
function realDate(iso: string): boolean {
  const d = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso;
}

function bad(message: string, status = 400) {
  return NextResponse.json({ error: 'invalid_input', message }, { status });
}

/** POST /api/chart: birth details -> full chart from the engine. Never logs the body. */
export async function POST(req: Request) {
  const limited = await engineLimit(req, 'chart', 300);
  if (limited) return limited;
  const text = await req.text();
  if (text.length > 1024) return bad('Request too large.', 413);

  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return bad('Request body must be JSON.');
  }
  const parsed = Body.safeParse(json);
  if (!parsed.success) return bad('Please check the birth date, time and place.');

  const { date, time, placeId, today, fold } = parsed.data;
  if (!realDate(date) || !realDate(today)) {
    return bad('That date does not exist.');
  }
  const place = placeById(placeId);
  if (!place) return bad('Unknown place. Pick one from the list.');

  const result = await engineChart({ date, time, zone: place.tz, lat: place.lat, lon: place.lon, today, fold });
  if (!result.ok) return NextResponse.json(result.error, { status: result.status });

  return NextResponse.json({
    birth: { date, time, place: place.label, placeId: place.id, fold: fold ?? null, lat: place.lat, lon: place.lon, zone: place.tz },
    response: result.data,
  });
}
