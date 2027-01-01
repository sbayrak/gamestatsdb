import type { MetadataRoute } from "next";
import {
  getConcurrentChart,
  getStoreListItems,
  getWeeklyTopSellers,
} from "@/components/game-details/api";
import { getTrendingGames } from "@/components/overview/trending/api";
import { getSpecialsData } from "@/components/overview/top-sellers/api";
import { absoluteUrl, SITE_URL } from "@/shared/constants/site";
import { gameDetailsPath } from "@/shared/utils";

// Rebuilt hourly, like the charts it lists.
export const dynamic = "force-static";
export const revalidate = 3600;

/** Steam store app type for demos: thin pages that shouldn't be indexed. */
const APP_TYPE_DEMO = 1;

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

/**
 * Popular games only: most played, most concurrent, top sellers and specials
 * (about 250 games). Steam has 150k+ apps, mostly DLC, demos and tools;
 * listing them all would flood Google with thin pages, and crawling them all
 * would use up the hosting plan. "Similar games" and DLC links are nofollow
 * for the same reason.
 */
async function popularGames(): Promise<Map<number, string>> {
  const [mostPlayed, topSellers, specials, concurrent] = await Promise.all([
    getTrendingGames(100),
    getWeeklyTopSellers(100),
    getSpecialsData(),
    getConcurrentChart(),
  ]);

  const games = new Map<number, string>();
  for (const game of mostPlayed) games.set(game.appid, game.name);
  for (const seller of topSellers) {
    if (seller.item?.name && seller.item.type !== APP_TYPE_DEMO) {
      games.set(seller.appid, seller.item.name);
    }
  }
  for (const special of specials ?? []) games.set(special.id, special.name);

  // The concurrent chart has ids only; look up names for the new ones.
  const unnamed = concurrent
    .map((rank) => rank.appid)
    .filter((appid) => !games.has(appid));
  for (const item of await getStoreListItems(unnamed)) {
    if (item.type !== APP_TYPE_DEMO) games.set(item.id, item.name);
  }

  return games;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const games = await popularGames();

  return [
    ...STATIC_PAGES.map(({ path, changeFrequency, priority }) => ({
      // The home page's canonical has no trailing slash; match it exactly.
      url: path === "/" ? SITE_URL : absoluteUrl(path),
      changeFrequency,
      priority,
    })),
    ...[...games].map(([appid, name]) => ({
      url: absoluteUrl(gameDetailsPath(appid, name)),
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
  ];
}
