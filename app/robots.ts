import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/shared/constants/site";

/**
 * Crawlers that collect whole sites for AI training or SEO databases. Search
 * engines and AI search (Googlebot, Bingbot, OAI-SearchBot, Claude-SearchBot,
 * PerplexityBot) are not listed, so they can still read game pages.
 */
const BULK_CRAWLERS = [
  "GPTBot",
  "ClaudeBot",
  "CCBot",
  "Bytespider",
  "Amazonbot",
  "meta-externalagent",
  "Diffbot",
  "ImagesiftBot",
  "PetalBot",
  "AhrefsBot",
  "SemrushBot",
  "MJ12bot",
  "DotBot",
  "DataForSeoBot",
  "BLEXBot",
  "Barkrowler",
];

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // JSON for the search box and live player counts: nothing to index.
        disallow: "/api/",
      },
      // A crawler follows only the group that names it, so repeat /api/.
      { userAgent: BULK_CRAWLERS, allow: "/", disallow: ["/api/", "/game/"] },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
