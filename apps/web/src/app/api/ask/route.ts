import { NextResponse } from 'next/server';
import { z } from 'zod';

import { engineMuhurtam, enginePanchang, engineToday } from '@/lib/engine';
import {
  GOOD_ACTIVITY, GOOD_ASK_DAYS, goodFacts, isGoodTool, NEEDS_BIRTH, panchangFacts, personFacts, TOOLS, type Facts,
} from '@/lib/ask/tools';
import { placeById } from '@/lib/places';
import { engineLimit, fail, readBody } from '@/lib/server/guard';

export const dynamic = 'force-dynamic';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const Body = z
  .object({
    tool: z.enum(TOOLS),
    birth: z.object({
      date: isoDate,
      time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/),
      placeId: z.number().int().positive(),
      fold: z.union([z.literal(0), z.literal(1)]).nullish(),
    }).strict().optional(),
    cityId: z.number().int().positive(),
    day: isoDate,
  })
  .strict();

export type AskReply = { facts: Facts; place: { id: number; label: string } };

/**
 * POST /api/ask (decision D21, step C1): one tool, its facts. No AI here yet.
 * Birth details are used to call the engine and are never returned or logged.
 */
export async function POST(req: Request) {
  // Same limit as before (120 an hour per visitor); like the other engine routes, it lets the
  // question through if the limit store (Postgres) cannot be reached.
  const limited = await engineLimit(req, 'ask', 120);
  if (limited) return limited;
  const read = await readBody(req, Body, 1024);
  if ('response' in read) return read.response;
  const { tool, birth, cityId, day } = read.data;

  const city = placeById(cityId);
  if (!city || !realDate(day)) return fail(400, 'bad_request', 'Please pick a city from the list.');
  const place = { id: city.id, label: city.label };

  if (tool === 'match') return reply({ facts: { tool }, place });

  if (!NEEDS_BIRTH[tool]) {
    const res = await enginePanchang({ date: day, zone: city.tz, lat: city.lat, lon: city.lon });
    if (!res.ok) return NextResponse.json(res.error, { status: res.status });
    return reply({ facts: panchangFacts(tool as 'panchang_today' | 'lagnam_now', res.data.panchang, Date.now()), place });
  }

  if (!birth) return fail(400, 'need_birth', 'Birth details are needed for this question.');
  const born = placeById(birth.placeId);
  if (!born || !realDate(birth.date)) return fail(400, 'bad_request', 'Please check the birth details.');
  const birthIn = { date: birth.date, time: birth.time, zone: born.tz, lat: born.lat, lon: born.lon, ...(birth.fold != null ? { fold: birth.fold } : {}) };

  if (isGoodTool(tool)) {
    const good = await engineMuhurtam({
      birth: birthIn, place: { zone: city.tz, lat: city.lat, lon: city.lon },
      start: day, days: GOOD_ASK_DAYS, activity: GOOD_ACTIVITY[tool],
    });
    if (!good.ok) return NextResponse.json(good.error, { status: good.status });
    return reply({ facts: goodFacts(tool, good.data), place });
  }

  const res = await engineToday({
    birth: birthIn,
    day,
    place: { zone: city.tz, lat: city.lat, lon: city.lon },
  });
  if (!res.ok) return NextResponse.json(res.error, { status: res.status });
  const facts = personFacts(tool as 'house_facing' | 'my_basics' | 'day_for_me', res.data);
  if (!facts) return fail(503, 'engine_old', 'The engine needs a restart to answer this question.');
  return reply({ facts, place });
}

function reply(body: AskReply) {
  return NextResponse.json(body, { headers: { 'cache-control': 'no-store' } });
}

function realDate(iso: string): boolean {
  const d = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso;
}
