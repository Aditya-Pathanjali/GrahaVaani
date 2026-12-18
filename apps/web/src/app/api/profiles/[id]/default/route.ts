import { fail, ok, sameOrigin } from '@/lib/server/guard';
import { setDefault } from '@/lib/server/profiles';
import { currentUser } from '@/lib/server/session';

export const dynamic = 'force-dynamic';

/** POST /api/profiles/:id/default: make this the profile the site opens with ("This is me"). */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return fail(403, 'forbidden', 'Request blocked.');
  const user = await currentUser();
  if (!user) return fail(401, 'signed_out', 'Please sign in.');
  if (!await setDefault(user.id, (await params).id)) return fail(404, 'not_found', 'Profile not found.');
  return ok();
}
