import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

/** `pnpm dev:api` runs the Worker here, for live counts and search in dev. */
const LOCAL_WORKER = 'http://localhost:8787';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Put <title>, description and canonical in <head> for every visitor
  // instead of streaming them into <body>. Crawlers that don't run JS
  // (ChatGPT search, Perplexity, Lighthouse) only read <head>.
  htmlLimitedBots: /.*/,
  images: {
    // Images come straight from Steam's CDN, already compressed. Static
    // hosting has no image optimizer.
    unoptimized: true,
  },
  experimental: {
    // Each game page needs about 14 Steam requests. Building a few pages at
    // a time keeps Steam from rate limiting the build.
    cpus: 2,
    staticGenerationMaxConcurrency: 4,
  },
};

/**
 * Production builds are plain files in out/, served by Cloudflare for free
 * and without limits. `next dev` renders any game on the fly instead.
 */
export default function config(phase: string): NextConfig {
  if (phase !== PHASE_DEVELOPMENT_SERVER) {
    return { ...nextConfig, output: 'export' };
  }
  return {
    ...nextConfig,
    rewrites: async () => [
      { source: '/api/:path*', destination: `${LOCAL_WORKER}/api/:path*` },
    ],
  };
}
