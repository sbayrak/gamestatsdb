import { getTrendingGames } from "@/components/overview/trending/api";
import { getSpecialsData } from "@/components/overview/top-sellers/api";
import { gameSlug } from "@/shared/utils";
import { getConcurrentChart, getStoreListItems, getWeeklyTopSellers } from "./api";

/** Steam store app type for demos: thin pages that shouldn't be indexed. */
const APP_TYPE_DEMO = 1;

export interface PopularGame {
  appid: number;
  name: string;
  slug: string;
}

/**
 * The games that get a static page and a sitemap entry: everything in our
 * charts (most played, most concurrent, top sellers, specials), 200 or so.
 * All other games load in the browser (see UnlistedGame). Steam has 150k+
 * apps, mostly DLC, demos and tools; building them all isn't possible, and
 * would flood Google with thin pages.
 */
export async function getPopularGames(): Promise<PopularGame[]> {
  const [mostPlayed, topSellers, specials, concurrent] = await Promise.all([
    getTrendingGames(100),
    getWeeklyTopSellers(100),
    getSpecialsData(),
    getConcurrentChart(),
  ]);
  const appids = new Set([
    ...mostPlayed.map((game) => game.appid),
    ...topSellers.map((seller) => seller.appid),
    ...(specials ?? []).map((special) => special.id),
    ...concurrent.map((rank) => rank.appid),
  ]);

  // Names come from one source, so links, file names and the sitemap agree.
  const items = await getStoreListItems([...appids]);
  return items
    .filter((item) => item.type !== APP_TYPE_DEMO)
    .map((item) => ({
      appid: item.id,
      name: item.name,
      slug: gameSlug(item.name),
    }));
}
