/* global process -- NODE_ENV is inlined by Next */
import { SteamAnswer, steamUrls } from "./steam-urls";
import {
  AppReviewsResponse,
  ConcurrentChartResponse,
  CurrentPlayersResponse,
  DeckReportResponse,
  FrameRateResponse,
  GameAchievementsResponse,
  GetItemsResponse,
  GetStoreCategoriesResponse,
  GetTagListResponse,
  MoreLikeThisResponse,
  NewsResponse,
  ReviewHistogramResponse,
  StoreItem,
  WeeklyTopSeller,
  WeeklyTopSellersResponse,
} from "./types";

/**
 * Steam data for the pages. Runs in two places:
 *  - at build time, when the charts and popular games become static files;
 *  - in the browser, for every other game. Steam doesn't allow requests from
 *    other sites' pages, so loadFromWorker() fetches the same answers through
 *    our Worker first and everything below reads those.
 *
 * Helpers return `undefined` or an empty list on failure, so one broken
 * endpoint never takes a page down. The exception is getGameStoreItem:
 * without it there is no page to show.
 */

interface SteamResult {
  /** Missing when Steam didn't answer at all. */
  status?: number;
  body?: unknown;
}

const TIMEOUT_MS = 10_000;

/** A failed build request is tried again after each of these delays. */
const RETRY_DELAYS_MS = process.env.NODE_ENV === "test" ? [0, 0] : [1_000, 5_000];

/** One answer per URL. Builds are short-lived; this only matters in dev. */
const KEEP_MS = 60 * 60 * 1000;
const answers = new Map<string, { at: number; result: Promise<SteamResult> }>();

/** For tests: forget everything Steam has answered. */
export function forgetSteamAnswers() {
  answers.clear();
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function requestSteam(url: string): Promise<SteamResult> {
  let status: number | undefined;
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, {
        // Lets the build's processes share answers, so every page shows the
        // same snapshot. scripts/clear-steam-data.mjs empties it per build.
        next: { revalidate: KEEP_MS / 1000 },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      status = res.status;
      // Steam's way of saying "nothing for this app"; asking again won't help.
      if (status === 404) return { status };
      if (!res.ok) throw new Error(`HTTP ${status}`);
      return { status, body: await res.json() };
    } catch (error) {
      if (attempt >= RETRY_DELAYS_MS.length) {
        console.error(`Steam request failed: ${url.split("?")[0]}`, error);
        return { status };
      }
      await wait(RETRY_DELAYS_MS[attempt]);
    }
  }
}

function steamRequest(url: string): Promise<SteamResult> {
  const known = answers.get(url);
  if (known && Date.now() - known.at < KEEP_MS) return known.result;
  // Browsers can't reach Steam: what the Worker didn't send stays unknown.
  if (typeof window !== "undefined" && process.env.NODE_ENV !== "test") {
    return Promise.resolve({});
  }
  const result = requestSteam(url);
  answers.set(url, { at: Date.now(), result });
  return result;
}

export async function steamJson<T>(url: string): Promise<T | undefined> {
  return (await steamRequest(url)).body as T | undefined;
}

/** In the browser: gets one game's Steam answers in a single request. */
export async function loadFromWorker(appid: number): Promise<void> {
  const res = await fetch(`/api/game/${appid}`);
  if (!res.ok) throw new Error(`Failed to load game ${appid}`);
  for (const [url, status, body] of (await res.json()) as SteamAnswer[]) {
    answers.set(url, {
      at: Date.now(),
      result: Promise.resolve(body == null ? { status } : { status, body }),
    });
  }
}

// ---------------------------------------------------------------------------
// Store items
// ---------------------------------------------------------------------------

/** Visible items, or `undefined` when Steam didn't answer. */
async function fetchStoreItems(url: string): Promise<StoreItem[] | undefined> {
  const data = await steamJson<GetItemsResponse>(url);
  if (!data) return;
  return (data.response.store_items ?? []).filter(
    (item) => item.success === 1 && item.visible !== false,
  );
}

/**
 * Everything the store knows about one app; `undefined` if there is no such
 * app. Throws when Steam doesn't answer, which stops the build: the version
 * that is already online is better than one with games missing.
 */
export async function getGameStoreItem(
  appid: number,
): Promise<StoreItem | undefined> {
  const items = await fetchStoreItems(steamUrls.storeItem(appid));
  if (!items) throw new Error(`Steam store data unavailable for ${appid}`);
  return items[0];
}

/** Lightweight cards (name, art, reviews) for DLC and similar-game lists. */
export async function getStoreCards(appids: number[]): Promise<StoreItem[]> {
  if (!appids.length) return [];
  return (await fetchStoreItems(steamUrls.storeCards(appids))) ?? [];
}

/**
 * Rows for ranked lists (most played, sitemap). One request per 100 apps
 * instead of one appdetails call per app, so long lists stay cheap.
 */
export async function getStoreListItems(
  appids: number[],
): Promise<StoreItem[]> {
  const urls: string[] = [];
  for (let i = 0; i < appids.length; i += 100) {
    urls.push(steamUrls.storeListItems(appids.slice(i, i + 100)));
  }
  const results = await Promise.all(urls.map(fetchStoreItems));
  return results.flatMap((items) => items ?? []);
}

export async function getSimilarGames(appid: number): Promise<StoreItem[]> {
  const data = await steamJson<MoreLikeThisResponse>(
    steamUrls.similarGames(appid),
  );
  return getStoreCards((data?.response.ids ?? []).map((id) => id.appid));
}

// ---------------------------------------------------------------------------
// Lookup tables (shared across all games)
// ---------------------------------------------------------------------------

export async function getTagNames(): Promise<Map<number, string>> {
  const data = await steamJson<GetTagListResponse>(steamUrls.tagNames());
  return new Map((data?.response.tags ?? []).map((t) => [t.tagid, t.name]));
}

export async function getCategoryNames(): Promise<Map<number, string>> {
  const data = await steamJson<GetStoreCategoriesResponse>(
    steamUrls.categoryNames(),
  );
  return new Map(
    (data?.response.categories ?? []).map((c) => [c.categoryid, c.display_name]),
  );
}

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
  const { status, body } = await steamRequest(steamUrls.players(appid));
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
    steamUrls.achievements(appid),
  );
  return data?.response.achievements ?? [];
}

export async function getReviews(appid: number) {
  const data = await steamJson<AppReviewsResponse>(steamUrls.reviews(appid));
  return data?.response;
}

export async function getReviewHistogram(appid: number) {
  const data = await steamJson<ReviewHistogramResponse>(
    steamUrls.reviewHistogram(appid),
  );
  return data?.success === 1 ? data.results : undefined;
}

export async function getNews(appid: number) {
  const data = await steamJson<NewsResponse>(steamUrls.news(appid));
  return data?.appnews?.newsitems ?? [];
}

export async function getDeckReport(appid: number) {
  const data = await steamJson<DeckReportResponse>(steamUrls.deckReport(appid));
  return data?.success === 1 ? data.results : undefined;
}

export async function getFrameRateStats(appid: number) {
  const data = await steamJson<FrameRateResponse>(steamUrls.frameRates(appid));
  return data?.response.frame_rates ?? [];
}

/** Steam's weekly top sellers by revenue (up to 100), with row data. */
export async function getWeeklyTopSellers(
  count = 100,
): Promise<WeeklyTopSeller[]> {
  const data = await steamJson<WeeklyTopSellersResponse>(
    steamUrls.weeklyTopSellers(count),
  );
  return (data?.response.ranks ?? []).filter(
    (rank) => rank.item?.success === 1 && rank.item.visible !== false,
  );
}

export async function getConcurrentChart() {
  const data = await steamJson<ConcurrentChartResponse>(
    steamUrls.concurrentChart(),
  );
  return data?.response.ranks ?? [];
}

// ---------------------------------------------------------------------------
// The whole page
// ---------------------------------------------------------------------------

/** Everything a game page shows; `undefined` if Steam has no such app. */
export async function loadGamePage(appid: number) {
  const item = await getGameStoreItem(appid);
  if (!item) return;

  const dlcIds = item.extra_details?.dlc_for_purchase?.dlc?.map((d) => d.appid);
  const [
    tagNames,
    categoryNames,
    players,
    chart,
    histogram,
    reviews,
    achievements,
    deckReport,
    frameRates,
    news,
    dlcCards,
    similar,
  ] = await Promise.all([
    getTagNames(),
    getCategoryNames(),
    getCurrentPlayers(appid),
    getConcurrentRank(appid),
    getReviewHistogram(appid),
    getReviews(appid),
    getAchievements(appid),
    getDeckReport(appid),
    getFrameRateStats(appid),
    getNews(appid),
    getStoreCards(dlcIds ?? []),
    getSimilarGames(appid),
  ]);

  return {
    item,
    tagNames,
    categoryNames,
    players,
    chart,
    histogram,
    reviews,
    achievements,
    deckReport,
    frameRates,
    news,
    dlcCards,
    similar,
    loadedAt: new Date(),
  };
}

export type GamePageData = NonNullable<Awaited<ReturnType<typeof loadGamePage>>>;
