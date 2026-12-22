import { NextResponse } from 'next/server';
import { z } from 'zod';

import { enginePredictions } from '@/lib/engine';
import { placeById } from '@/lib/places';
import type { AreaId } from '@/lib/predictions-types';
import { engineLimit } from '@/lib/server/guard';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((iso) => {
  // 2021-02-30 parses in JS (as 2 March); reject it instead.
  const d = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso;
});

/** Place comes from the server's own list (by id), never from client coordinates. */
const Body = z
  .object({
    date: isoDate,
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/),
    placeId: z.number().int().positive(),
    today: isoDate,
    fold: z.union([z.literal(0), z.literal(1)]).optional(),
    gender: z.enum(['male', 'female', 'other']).optional(),
  })
  .strict();

/** One area can also be asked about one time, past or coming (D32). */
const AreaBody = Body.extend({ when: z.object({ from: isoDate, to: isoDate }).strict().optional() }).strict();

function bad(message: string, status = 400) {
  return NextResponse.json({ error: 'invalid_input', message }, { status });
}

/** Birth details -> every area, or one area in detail. Never logs the body. */
export async function predictionsRoute(req: Request, area: AreaId | null) {
  const limited = await engineLimit(req, 'predictions', 200);
  if (limited) return limited;
  const text = await req.text();
  if (text.length > 1024) return bad('Request too large.', 413);

  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return bad('Request body must be JSON.');
  }
  const parsed = (area ? AreaBody : Body).safeParse(json);
  if (!parsed.success) return bad('Please check the birth date, time and place.');
  const { placeId, when, ...birth } = parsed.data as z.infer<typeof AreaBody>;
  const place = placeById(placeId);
  if (!place) return bad('Unknown place. Pick one from the list.');

  const result = await enginePredictions({ ...birth, zone: place.tz, lat: place.lat, lon: place.lon, ...(when ? { when_from: when.from, when_to: when.to } : {}) }, area);
  return result.ok ? NextResponse.json(result.data) : NextResponse.json(result.error, { status: result.status });
}
