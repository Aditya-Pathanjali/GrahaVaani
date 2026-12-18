/** Only paths on this site may be used after sign-in (no open redirects). Used by server pages and client forms. */
export function safeNext(next: string | null | undefined, fallback = '/today'): string {
  return next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/\\') ? next : fallback;
}
