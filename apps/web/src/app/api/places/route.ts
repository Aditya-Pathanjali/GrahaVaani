import { NextResponse, type NextRequest } from 'next/server';

import { searchPlaces } from '@/lib/places';

/** City search for the birth form: GET /api/places?q=vijay */
export function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get('q') ?? '').slice(0, 64);
  const places = searchPlaces(q).map(({ id, label, lat, lon, tz }) => ({ id, label, lat, lon, tz }));
  return NextResponse.json({ places }, { headers: { 'cache-control': 'public, max-age=86400' } });
}
