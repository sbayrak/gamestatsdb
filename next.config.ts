import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  reactStrictMode: true,
  // Put <title>, description and canonical in <head> for every visitor
  // instead of streaming them into <body>. Crawlers that don't run JS
  // (ChatGPT search, Perplexity, Lighthouse) only read <head>. Game pages
  // already wait for the same Steam data, so this costs no time.
  htmlLimitedBots: /.*/,
  images: {
    // Serve images straight from their source instead of through Vercel's
    // optimizer. Nearly all of them are Steam CDN JPGs that are already
    // compressed, and optimizing thousands of game pages' screenshots and
    // icons blew through the Hobby plan's image cache-write limit.
    unoptimized: true,
    // domains: ['shared.akamai.steamstatic.com'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'shared.akamai.steamstatic.com',
        port: '',
        pathname: '/store_item_assets/**',
      },
      {
        // Achievement icons
        protocol: 'https',
        hostname: 'cdn.akamai.steamstatic.com',
        port: '',
        pathname: '/steamcommunity/public/images/apps/**',
      },
    ],
  },
};

export default nextConfig;
