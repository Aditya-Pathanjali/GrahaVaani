import { NextResponse } from 'next/server';

import { toArea } from '@/lib/predictions-types';
import { predictionsRoute } from '@/lib/server/predictions';

export const dynamic = 'force-dynamic';

/** POST /api/predictions/career: one life area in detail, with dated periods. */
export async function POST(req: Request, { params }: { params: Promise<{ area: string }> }) {
  const area = toArea((await params).area);
  if (!area) return NextResponse.json({ error: 'not_found', message: 'Unknown area.' }, { status: 404 });
  return predictionsRoute(req, area);
}
