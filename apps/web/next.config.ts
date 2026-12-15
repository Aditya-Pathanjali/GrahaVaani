import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // This repo keeps a hand-written CLAUDE.md at the root; don't let `next dev` add AGENTS.md files.
  agentRules: false,
};

export default nextConfig;
