import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // This repo keeps a hand-written CLAUDE.md at the root; don't let `next dev` add AGENTS.md files.
  agentRules: false,
  // The GeoNames place list is read from disk at runtime by the place and chart API routes.
  outputFileTracingIncludes: {
    '/api/places': ['./data/places.tsv'],
    '/api/chart': ['./data/places.tsv'],
    '/api/compatibility': ['./data/places.tsv'],
    '/api/panchang': ['./data/places.tsv'],
    '/api/today': ['./data/places.tsv'],
  },
};

export default nextConfig;
