/** Required env var: throws so misconfiguration fails fast (requirements §10.1). */
export function env(key: string): string {
  const value = process.env[key];
  if (value === undefined || value === '') {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

/** Optional env var; empty string counts as unset. */
export function optionalEnv(key: string): string | undefined {
  const value = process.env[key];
  return value === '' ? undefined : value;
}
