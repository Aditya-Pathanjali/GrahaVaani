import { NextResponse, type NextRequest } from 'next/server';

import { enginePanchang } from '@/lib/engine';
import type { PanchangPayload } from '@/lib/panchang-types';
import { placeById } from '@/lib/places';
import { engineLimit } from '@/lib/server/guard';

/** Daily panchangam (decision D15): GET /api/panchang?date=2026-12-16&place=1269843. No personal data. */
export async function GET(req: NextRequest) {
  const limited = await engineLimit(req, 'panchang', 600);
  if (limited) return limited;
  const q = req.nextUrl.searchParams;
  const date = q.get('date') ?? '';
  const placeId = Number(q.get('place'));

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !realDate(date)) {
    return bad('bad_date', 'Choose a valid date.');
  }
  const year = Number(date.slice(0, 4));
  if (year < 1800 || year > 2100) return bad('date_out_of_range', 'Dates must be between 1800 and 2100.');
  const place = Number.isInteger(placeId) ? placeById(placeId) : undefined;
  if (!place) return bad('unknown_place', 'Choose a city from the list.');

  const result = await enginePanchang({ date, zone: place.tz, lat: place.lat, lon: place.lon });
  if (!result.ok) return NextResponse.json(result.error, { status: result.status });

  const payload: PanchangPayload = { place: { id: place.id, label: place.label }, response: result.data };
  // The same date and city always give the same answer, so browsers and Vercel's edge keep it for a day.
  return NextResponse.json(payload, { headers: { 'cache-control': 'public, max-age=86400, s-maxage=86400' } });
}

function bad(error: string, message: string) {
  return NextResponse.json({ error, message }, { status: 400 });
}

function realDate(iso: string): boolean {
  const d = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso;
}
