// Server-only. Account database (decisions D18, D24): Postgres through `pg`, at DATABASE_URL.
// Local development uses the Docker container in docker-compose.yml; the live site uses Neon
// (or any Postgres). The schema is in db/migrations and is applied with `npm run db:migrate`.
// All SQL lives in lib/server/*.
import pg from 'pg';

import { env } from '@/lib/env';

export type Db = Pick<pg.PoolClient, 'query'>;

const g = globalThis as unknown as { __gvPool?: pg.Pool };

/** The shared pool, created on first use (kept across hot reloads in development). */
function pool(): pg.Pool {
  if (g.__gvPool) return g.__gvPool;
  const p = new pg.Pool({
    connectionString: env('DATABASE_URL'),
    max: Number(process.env.DATABASE_POOL_MAX ?? 5),
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  });
  // An idle connection dropped by the server (Neon scales to zero) must not crash the process.
  p.on('error', (e) => console.error('database pool error:', e.message));
  g.__gvPool = p;
  return p;
}

/** All rows of a query. Values are always passed as parameters ($1, $2, ...), never spliced in. */
export async function many<T>(sql: string, params: unknown[] = [], via: Db = pool()): Promise<T[]> {
  return (await via.query(sql, params)).rows as T[];
}

/** The first row, or undefined. */
export async function one<T>(sql: string, params: unknown[] = [], via: Db = pool()): Promise<T | undefined> {
  return (await via.query(sql, params)).rows[0] as T | undefined;
}

/** Runs a statement and returns how many rows it touched. */
export async function run(sql: string, params: unknown[] = [], via: Db = pool()): Promise<number> {
  return (await via.query(sql, params)).rowCount ?? 0;
}

/** Runs `fn` in one transaction on one connection; rolls back if it throws. */
export async function tx<T>(fn: (c: Db) => Promise<T>): Promise<T> {
  const client = await pool().connect();
  try {
    await client.query('BEGIN');
    const out = await fn(client);
    await client.query('COMMIT');
    return out;
  } catch (e) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw e;
  } finally {
    client.release();
  }
}
