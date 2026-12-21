import { NextResponse, type NextRequest } from 'next/server';

/**
 * Strict Content Security Policy for every page (owner request 2026-12-20, decision D30).
 *
 * A fresh random nonce per request; Next.js reads it from the request's CSP header and puts it on
 * its own scripts, so only those run ('strict-dynamic' lets them load the page's chunks). Anything
 * injected without the nonce is refused, and connect-src keeps the page from sending data anywhere
 * but this site. Styles allow 'unsafe-inline' for React style attributes (no nonce there, as a
 * nonce would switch 'unsafe-inline' off). All pages render per request, so every page gets one.
 *
 * CSP_MODE=report sends the same policy as Content-Security-Policy-Report-Only (violations are only
 * logged in the browser console), for a first look on a new host.
 */
export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  const dev = process.env.NODE_ENV === 'development';
  const https = request.nextUrl.protocol === 'https:' || request.headers.get('x-forwarded-proto') === 'https';
  const policy = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self'${dev ? ' ws: wss:' : ''}`,
    "worker-src 'self'",
    "manifest-src 'self'",
    "media-src 'none'",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(https ? ['upgrade-insecure-requests'] : []),
  ].join('; ');
  const header = process.env.CSP_MODE === 'report' ? 'Content-Security-Policy-Report-Only' : 'Content-Security-Policy';

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  // Next.js finds the nonce in this request header (only the enforcing name is read).
  requestHeaders.set('Content-Security-Policy', policy);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set(header, policy);
  return response;
}

export const config = {
  matcher: [
    {
      // Pages only: API routes, static files and the service worker get the fixed headers in next.config.ts.
      source: '/((?!api|_next/static|_next/image|favicon.ico|sw.js|.*\\.(?:png|jpg|svg|ico|webmanifest|txt|woff2)$).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
};
