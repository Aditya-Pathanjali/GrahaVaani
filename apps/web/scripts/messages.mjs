// Shows the messages people sent from the Contact page, newest first (decision D29).
// Usage:  npm run messages                  show them
//         npm run messages -- delete <id>   remove one after answering it
// Reads DATABASE_URL and BIRTH_DATA_KEY from the environment or .env.local.
import { createDecipheriv } from 'node:crypto';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import pg from 'pg';

const envFile = path.join(path.dirname(path.dirname(fileURLToPath(import.meta.url))), '.env.local');
if (!process.env.DATABASE_URL && existsSync(envFile)) process.loadEnvFile(envFile);
const { DATABASE_URL, BIRTH_DATA_KEY } = process.env;
if (!DATABASE_URL || !BIRTH_DATA_KEY) {
  console.error('DATABASE_URL and BIRTH_DATA_KEY must be set (see apps/web/.env.example).');
  process.exit(1);
}

/** Same format as encryptJson in src/lib/server/crypto.ts. */
function decrypt(blob, aad) {
  const [, iv, tag, ct] = blob.split('.');
  const d = createDecipheriv('aes-256-gcm', Buffer.from(BIRTH_DATA_KEY, 'base64'), Buffer.from(iv, 'base64url'));
  d.setAAD(Buffer.from(aad));
  d.setAuthTag(Buffer.from(tag, 'base64url'));
  return JSON.parse(Buffer.concat([d.update(Buffer.from(ct, 'base64url')), d.final()]).toString('utf8'));
}

/** Visitors write this text: drop control characters so it cannot play tricks on the terminal. */
const clean = (s) => String(s ?? '').replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, ' ');

const client = new pg.Client({ connectionString: DATABASE_URL });
await client.connect();
try {
  const [action, id] = process.argv.slice(2);
  if (action === 'delete' && id) {
    const { rowCount } = await client.query('DELETE FROM contact_messages WHERE id = $1', [id]);
    console.log(rowCount ? 'Deleted.' : 'No message has that id.');
  } else if (action) {
    console.error('Use: npm run messages   or   npm run messages -- delete <id>');
    process.exitCode = 1;
  } else {
    const { rows } = await client.query('SELECT id, data, created_at FROM contact_messages ORDER BY created_at DESC');
    console.log(rows.length ? `${rows.length} message(s)` : 'No messages yet.');
    for (const r of rows) {
      console.log(`\n----- ${r.created_at.toLocaleString()}   id: ${r.id}`);
      try {
        const m = decrypt(r.data, `contact:${r.id}`);
        console.log(`From:  ${clean(m.name) || '(no name)'} <${clean(m.email)}>\nAbout: ${clean(m.topic)}\n\n${clean(m.message)}`);
      } catch {
        console.log('Cannot be read: BIRTH_DATA_KEY here is not the one the live site uses.');
      }
    }
  }
} finally {
  await client.end();
}
