import { NextResponse } from 'next/server';

import { engineHealth } from '@/lib/engine';

export const dynamic = 'force-dynamic';

/** Liveness of the web app plus reachability of the private engine. */
export async function GET() {
  return NextResponse.json({ web: 'ok', engine: await engineHealth() });
}
