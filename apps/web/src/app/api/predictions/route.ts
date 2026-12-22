import { predictionsRoute } from '@/lib/server/predictions';

export const dynamic = 'force-dynamic';

/** POST /api/predictions: every life area for these birth details (decision D31). */
export function POST(req: Request) {
  return predictionsRoute(req, null);
}
