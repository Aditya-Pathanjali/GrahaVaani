import { z } from 'zod';

import { TOPICS } from '@/lib/i18n/ui-contact';
import { contactOpen, deliver } from '@/lib/server/contact';
import { allow, clientIp, fail, ok, readBody } from '@/lib/server/guard';

export const dynamic = 'force-dynamic';

const Body = z
  .object({
    name: z.string().trim().max(80).optional(),
    email: z.string().trim().email('bad_email').max(254),
    topic: z.enum(TOPICS),
    message: z.string().trim().min(10, 'too_short').max(3000),
    /** Hidden field people never see; bots that fill it are answered "sent" and nothing is sent. */
    website: z.string().max(200).optional(),
  })
  .strict();

/**
 * POST /api/contact: passes a visitor's message to the site owner, by email or through the
 * database (lib/server/contact.ts). The message is never logged. Five messages per hour per visitor.
 */
export async function POST(req: Request) {
  if (!contactOpen()) return fail(503, 'closed', 'The contact form is not open yet.');
  const body = await readBody(req, Body, 8192);
  if ('response' in body) return body.response;
  const { name, email, topic, message, website } = body.data;
  if (website) return ok();
  try {
    if (!(await allow(`contact:${clientIp(req)}`, 5, 3600))) return fail(429, 'slow_down', 'Too many messages for now.');
  } catch { /* no database: the hidden field and the size caps still apply */ }
  return (await deliver({ name, email, topic, message })) ? ok() : fail(502, 'not_sent', 'The message could not be sent just now.');
}
