import { fail, ok, readBody, sameOrigin } from '@/lib/server/guard';
import { deleteProfile, ProfileInput, updateProfile } from '@/lib/server/profiles';
import { currentUser } from '@/lib/server/session';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ id: string }> };

/** PATCH /api/profiles/:id: replace a saved profile's details. */
export async function PATCH(req: Request, { params }: Ctx) {
  const user = await currentUser();
  if (!user) return fail(401, 'signed_out', 'Please sign in.');
  const body = await readBody(req, ProfileInput);
  if ('response' in body) return body.response;
  const res = await updateProfile(user.id, (await params).id, body.data);
  if (!res.ok) {
    return res.error === 'missing' ? fail(404, 'not_found', 'Profile not found.') : fail(400, 'bad_request', 'Unknown place. Pick one from the list.');
  }
  return ok({ profile: res.profile });
}

/** DELETE /api/profiles/:id */
export async function DELETE(req: Request, { params }: Ctx) {
  if (!sameOrigin(req)) return fail(403, 'forbidden', 'Request blocked.');
  const user = await currentUser();
  if (!user) return fail(401, 'signed_out', 'Please sign in.');
  if (!await deleteProfile(user.id, (await params).id)) return fail(404, 'not_found', 'Profile not found.');
  return ok();
}
