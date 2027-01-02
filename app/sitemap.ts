import type { MetadataRoute } from "next";
import { getPopularGames } from "@/components/game-details/popular";
import { absoluteUrl, SITE_URL } from "@/shared/constants/site";
import { gameDetailsPath } from "@/shared/utils";

export const dynamic = "force-static";

const STATIC_PAGES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "hourly", priority: 1 },
  { path: "/most-played", changeFrequency: "hourly", priority: 0.9 },
  { path: "/top-sellers", changeFrequency: "daily", priority: 0.9 },
  { path: "/deals", changeFrequency: "daily", priority: 0.8 },
  { path: "/about", changeFrequency: "yearly", priority: 0.3 },
  { path: "/data-source", changeFrequency: "yearly", priority: 0.3 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.2 },
  { path: "/disclaimer", changeFrequency: "yearly", priority: 0.2 },
];

/** Lists exactly the games that have a static page (see getPopularGames). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const games = await getPopularGames();

  return [
    ...STATIC_PAGES.map(({ path, changeFrequency, priority }) => ({
      // The home page's canonical has no trailing slash; match it exactly.
      url: path === "/" ? SITE_URL : absoluteUrl(path),
      changeFrequency,
      priority,
    })),
    ...games.map(({ appid, name }) => ({
      url: absoluteUrl(gameDetailsPath(appid, name)),
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
  ];
}
