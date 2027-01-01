import { unstable_cache } from "next/cache";
import { cache } from "react";
import {
  AppReviewsResponse,
  DeckReportResponse,
  FrameRateResponse,
  GameAchievementsResponse,
  GetItemsResponse,
  GetStoreCategoriesResponse,
  GetTagListResponse,
  ConcurrentChartResponse,
  CurrentPlayersResponse,
  MoreLikeThisResponse,
  NewsResponse,
  ReviewHistogramResponse,
  StoreItem,
  WeeklyTopSeller,
  WeeklyTopSellersResponse,
} from "./types";

/**
 * Data layer for /game/[appid]. Every endpoint here works without a Steam
 * Web API key. Each helper returns `undefined` on failure so one slow or
 * broken endpoint never takes the whole page down. The one exception is
 * getGameStoreItem: without it there is no page to show.
 */

const STEAM_API = "https://api.steampowered.com";
const STEAM_STORE = "https://store.steampowered.com";

// Same region as the rest of the site (overview uses cc=de).
export const STEAM_COUNTRY = "DE";
export const STEAM_LANGUAGE = "english";

const STORE_CONTEXT = {
  language: STEAM_LANGUAGE,
  country_code: STEAM_COUNTRY,
};

/**
 * Steam responses are never stored (`no-store`): the finished pages are
 * cached instead, and the Hobby plan limits stored responses to 200k units a
 * month, which the hourly charts alone would nearly use up.
 *
 * So every page that reads from here must export `dynamic = "force-static"`
 * and `revalidate`. Without them it renders, and calls Steam, on every visit
 * (app/caching.test.ts checks this).
 */
const TIMEOUT_MS = 10_000;

/** Seconds until a page built while a Steam endpoint failed is rebuilt. */
const RETRY_AFTER = 3600;

/**
 * Shortens the cache window of the page being rendered, so a page built
 * during a Steam outage is rebuilt soon instead of showing gaps all day.
 */
const retryPageSoon = unstable_cache(async () => true, ["retry-page-soon"], {
  revalidate: RETRY_AFTER,
});

/**
 * One request per URL and render, however many sections ask for it. Set
 * `allow404` for endpoints where a 404 is an answer rather than a failure.
 */
const steamRequest = cache(
  async (
    url: string,
    allow404 = false,
  ): Promise<{ status?: number; body?: unknown }> => {
    let status: number | undefined;
    try {
      const res = await fetch(url, {
        cache: "no-store",
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      status = res.status;
      if (status === 404 && allow404) return { status };
      if (!res.ok) throw new Error(`HTTP ${status}`);
      return { status, body: await res.json() };
    } catch (error) {
      console.error(`Steam request failed: ${url.split("?")[0]}`, error);
      await retryPageSoon();
      return { status };
    }
  },
);

async function steamJson<T>(url: string): Promise<T | undefined> {
  return (await steamRequest(url)).body as T | undefined;
}

/** `Service` interfaces take their arguments as URL-encoded `input_json`. */
function serviceUrl(path: string, input: unknown): string {
  return `${STEAM_API}/${path}?input_json=${encodeURIComponent(
    JSON.stringify(input),
  )}`;
}

// ---------------------------------------------------------------------------
// Store items
// ---------------------------------------------------------------------------

const FULL_DATA_REQUEST = {
  include_assets: true,
  include_release: true,
  include_platforms: true,
  include_all_purchase_options: true,
  include_screenshots: true,
  include_trailers: true,
  include_ratings: true,
  include_tag_count: 20,
  include_reviews: true,
  include_basic_info: true,
  include_supported_languages: true,
  include_extra_details: true,
};

const CARD_DATA_REQUEST = {
  include_assets: true,
  include_reviews: true,
  include_release: true,
  include_all_purchase_options: true,
};

/** Visible items for these apps, or `undefined` when Steam didn't answer. */
async function fetchStoreItems(
  appids: number[],
  dataRequest: object,
): Promise<StoreItem[] | undefined> {
  if (!appids.length) return [];
  const data = await steamJson<GetItemsResponse>(
    serviceUrl("IStoreBrowseService/GetItems/v1/", {
      ids: appids.map((appid) => ({ appid })),
      context: STORE_CONTEXT,
      data_request: dataRequest,
    }),
  );
  if (!data) return;
  return (data.response.store_items ?? []).filter(
    (item) => item.success === 1 && item.visible !== false,
  );
}

/**
 * Everything the store knows about one app; `undefined` if there is no such
 * app. Cached per request. Throws when Steam doesn't answer: pages are
 * cached, and a brief outage must not be stored as "game not found".
 */
export const getGameStoreItem = cache(
  async (appid: number): Promise<StoreItem | undefined> => {
    const items = await fetchStoreItems([appid], FULL_DATA_REQUEST);
    if (!items) throw new Error(`Steam store data unavailable for ${appid}`);
    return items[0];
  },
);

/** Lightweight cards (name, art, reviews) for DLC and similar-game lists. */
export async function getStoreCards(appids: number[]): Promise<StoreItem[]> {
  return (await fetchStoreItems(appids, CARD_DATA_REQUEST)) ?? [];
}

/** What ranked lists show per row: art, price, platforms, reviews. */
export const LIST_DATA_REQUEST = {
  ...CARD_DATA_REQUEST,
  include_platforms: true,
};

/**
 * Rows for ranked lists (most played, sitemap). One request per 100 apps
 * instead of one appdetails call per app, so long lists stay cheap.
 */
export async function getStoreListItems(
  appids: number[],
): Promise<StoreItem[]> {
  const chunks: number[][] = [];
  for (let i = 0; i < appids.length; i += 100) {
    chunks.push(appids.slice(i, i + 100));
  }
  const results = await Promise.all(
    chunks.map((chunk) => fetchStoreItems(chunk, LIST_DATA_REQUEST)),
  );
  return results.flatMap((items) => items ?? []);
}

export async function getSimilarGames(
  appid: number,
  count = 12,
): Promise<StoreItem[]> {
  const data = await steamJson<MoreLikeThisResponse>(
    serviceUrl("IStoreQueryService/MoreLikeThis/v1/", {
      item_id: { appid },
      count,
      context: STORE_CONTEXT,
    }),
  );
  const ids = (data?.response.ids ?? []).map((id) => id.appid);
  return getStoreCards(ids);
}

// ---------------------------------------------------------------------------
// Lookup tables (shared across all games)
// ---------------------------------------------------------------------------

export const getTagNames = cache(async (): Promise<Map<number, string>> => {
  const data = await steamJson<GetTagListResponse>(
    `${STEAM_API}/IStoreService/GetTagList/v1/?language=${STEAM_LANGUAGE}`,
  );
  return new Map((data?.response.tags ?? []).map((t) => [t.tagid, t.name]));
});

export const getCategoryNames = cache(
  async (): Promise<Map<number, string>> => {
    const data = await steamJson<GetStoreCategoriesResponse>(
      `${STEAM_API}/IStoreBrowseService/GetStoreCategories/v1/?language=${STEAM_LANGUAGE}`,
    );
    return new Map(
      (data?.response.categories ?? []).map((c) => [
        c.categoryid,
        c.display_name,
      ]),
    );
  },
);

// ---------------------------------------------------------------------------
// Stats
// ---------------------------------------------------------------------------

/**
 * Players online now. `null` means Steam has no count for this app (it
 * answers 404 for unreleased games, some DLC and tools), which is normal;
 * `undefined` means the request failed.
 */
export async function getCurrentPlayers(
  appid: number,
): Promise<number | null | undefined> {
  const { status, body } = await steamRequest(
    `${STEAM_API}/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=${appid}`,
    true,
  );
  if (status === 404) return null;
  if (!body) return;
  const { response } = body as CurrentPlayersResponse;
  return response.result === 1 ? (response.player_count ?? null) : null;
}

/**
 * Today's concurrent-players chart position (top 100 only). Undefined when
 * the game isn't in the top 100.
 */
export async function getConcurrentRank(appid: number) {
  const ranks = await getConcurrentChart();
  return ranks.find((r) => r.appid === appid);
}

/** Names, descriptions, icons and global unlock % in one keyless call. */
export async function getAchievements(appid: number) {
  const data = await steamJson<GameAchievementsResponse>(
    `${STEAM_API}/IPlayerService/GetGameAchievements/v1/?appid=${appid}&language=${STEAM_LANGUAGE}`,
  );
  return data?.response.achievements ?? [];
}

export async function getReviews(appid: number, count = 6) {
  const data = await steamJson<AppReviewsResponse>(
    `${STEAM_API}/IUserReviewsService/GetAppReviews/v1/?appid=${appid}&num_per_page=${count}&languages=${STEAM_LANGUAGE}`,
  );
  return data?.response;
}

/** Monthly up/down review counts since release. */
export async function getReviewHistogram(appid: number) {
  const data = await steamJson<ReviewHistogramResponse>(
    `${STEAM_STORE}/appreviewhistogram/${appid}?l=${STEAM_LANGUAGE}&review_score_preference=0`,
  );
  return data?.success === 1 ? data.results : undefined;
}

/** Official announcements only; the default feed mixes in press sites. */
export async function getNews(appid: number, count = 5) {
  const data = await steamJson<NewsResponse>(
    `${STEAM_API}/ISteamNews/GetNewsForApp/v2/?appid=${appid}&count=${count}&maxlength=400&feeds=steam_community_announcements`,
  );
  return data?.appnews?.newsitems ?? [];
}

export async function getDeckReport(appid: number) {
  const data = await steamJson<DeckReportResponse>(
    `${STEAM_STORE}/saleaction/ajaxgetdeckappcompatibilityreport?nAppID=${appid}&l=${STEAM_LANGUAGE}`,
  );
  return data?.success === 1 ? data.results : undefined;
}

/** Steam's weekly top sellers by revenue (up to 100), with row data. */
export async function getWeeklyTopSellers(
  count = 100,
): Promise<WeeklyTopSeller[]> {
  const data = await steamJson<WeeklyTopSellersResponse>(
    serviceUrl("IStoreTopSellersService/GetWeeklyTopSellers/v1/", {
      country_code: STEAM_COUNTRY,
      context: STORE_CONTEXT,
      data_request: LIST_DATA_REQUEST,
      page_count: count,
    }),
  );
  return (data?.response.ranks ?? []).filter(
    (rank) => rank.item?.success === 1 && rank.item.visible !== false,
  );
}

/** Today's top 100 by concurrent players. */
export async function getConcurrentChart() {
  const data = await steamJson<ConcurrentChartResponse>(
    `${STEAM_API}/ISteamChartsService/GetGamesByConcurrentPlayers/v1/`,
  );
  return data?.response.ranks ?? [];
}

/** Undocumented: 30-day FPS reports per (unlabelled) hardware cluster. */
export async function getFrameRateStats(appid: number) {
  const data = await steamJson<FrameRateResponse>(
    `${STEAM_API}/IGamePerformanceStatsService/GetGameFrameRateStats/v1/?appid=${appid}`,
  );
  return data?.response.frame_rates ?? [];
}
