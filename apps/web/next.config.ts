import type { NextConfig } from 'next';

/**
 * Security headers on every page and route. Pages get their strict, per-request CSP (with a script
 * nonce) from src/proxy.ts; API routes, static files and the service worker get the fixed one below.
 */
const FIXED_CSP = "default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
const SECURITY_HEADERS = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: '/:path*', headers: SECURITY_HEADERS },
      { source: '/api/:path*', headers: [{ key: 'Content-Security-Policy', value: "default-src 'none'; frame-ancestors 'none'" }] },
      { source: '/_next/static/:path*', headers: [{ key: 'Content-Security-Policy', value: FIXED_CSP }] },
      { source: '/sw.js', headers: [{ key: 'Content-Security-Policy', value: FIXED_CSP }] },
    ];
  },
  // This repo keeps a hand-written CLAUDE.md at the root; don't let `next dev` add AGENTS.md files.
  agentRules: false,
  // The GeoNames place list is read from disk at runtime by the place and chart API routes,
  // and by the profile routes (lib/server/profiles.ts) to look up a saved place.
  outputFileTracingIncludes: {
    '/api/ask': ['./data/places.tsv'],
    '/api/profiles': ['./data/places.tsv'],
    '/api/profiles/**': ['./data/places.tsv'],
    '/api/settings': ['./data/places.tsv'],
    '/api/places': ['./data/places.tsv'],
    '/api/chart': ['./data/places.tsv'],
    '/api/compatibility': ['./data/places.tsv'],
    '/api/panchang': ['./data/places.tsv'],
    '/api/today': ['./data/places.tsv'],
    '/api/good-days': ['./data/places.tsv'],
    '/api/good-days/**': ['./data/places.tsv'],
  },
};

export default nextConfig;
