/**
 * Steam endpoints for one game, none of which needs a Web API key. Shared by
 * the build (api.ts) and the Worker (worker/index.ts): the Worker answers
 * with these exact URLs as keys, so both must build them the same way.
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

export const SIMILAR_GAMES_COUNT = 8;
const REVIEWS_COUNT = 6;
const NEWS_COUNT = 6;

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

/** What ranked lists show per row: art, price, platforms, reviews. */
const LIST_DATA_REQUEST = { ...CARD_DATA_REQUEST, include_platforms: true };

/** `Service` interfaces take their arguments as URL-encoded `input_json`. */
function serviceUrl(path: string, input: unknown): string {
  return `${STEAM_API}/${path}?input_json=${encodeURIComponent(
    JSON.stringify(input),
  )}`;
}

function storeItemsUrl(appids: number[], dataRequest: object): string {
  return serviceUrl("IStoreBrowseService/GetItems/v1/", {
    ids: appids.map((appid) => ({ appid })),
    context: STORE_CONTEXT,
    data_request: dataRequest,
  });
}

export const steamUrls = {
  storeItem: (appid: number) => storeItemsUrl([appid], FULL_DATA_REQUEST),
  storeCards: (appids: number[]) => storeItemsUrl(appids, CARD_DATA_REQUEST),
  storeListItems: (appids: number[]) =>
    storeItemsUrl(appids, LIST_DATA_REQUEST),
  similarGames: (appid: number) =>
    serviceUrl("IStoreQueryService/MoreLikeThis/v1/", {
      item_id: { appid },
      count: SIMILAR_GAMES_COUNT,
      context: STORE_CONTEXT,
    }),
  weeklyTopSellers: (count: number) =>
    serviceUrl("IStoreTopSellersService/GetWeeklyTopSellers/v1/", {
      country_code: STEAM_COUNTRY,
      context: STORE_CONTEXT,
      data_request: LIST_DATA_REQUEST,
      page_count: count,
    }),
  tagNames: () =>
    `${STEAM_API}/IStoreService/GetTagList/v1/?language=${STEAM_LANGUAGE}`,
  categoryNames: () =>
    `${STEAM_API}/IStoreBrowseService/GetStoreCategories/v1/?language=${STEAM_LANGUAGE}`,
  players: (appid: number) =>
    `${STEAM_API}/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=${appid}`,
  achievements: (appid: number) =>
    `${STEAM_API}/IPlayerService/GetGameAchievements/v1/?appid=${appid}&language=${STEAM_LANGUAGE}`,
  reviews: (appid: number) =>
    `${STEAM_API}/IUserReviewsService/GetAppReviews/v1/?appid=${appid}&num_per_page=${REVIEWS_COUNT}&languages=${STEAM_LANGUAGE}`,
  /** Monthly up/down review counts since release. */
  reviewHistogram: (appid: number) =>
    `${STEAM_STORE}/appreviewhistogram/${appid}?l=${STEAM_LANGUAGE}&review_score_preference=0`,
  /** Official announcements only; the default feed mixes in press sites. */
  news: (appid: number) =>
    `${STEAM_API}/ISteamNews/GetNewsForApp/v2/?appid=${appid}&count=${NEWS_COUNT}&maxlength=400&feeds=steam_community_announcements`,
  deckReport: (appid: number) =>
    `${STEAM_STORE}/saleaction/ajaxgetdeckappcompatibilityreport?nAppID=${appid}&l=${STEAM_LANGUAGE}`,
  /** Undocumented: 30-day FPS reports per (unlabelled) hardware cluster. */
  frameRates: (appid: number) =>
    `${STEAM_API}/IGamePerformanceStatsService/GetGameFrameRateStats/v1/?appid=${appid}`,
  /** Today's top 100 by concurrent players. */
  concurrentChart: () =>
    `${STEAM_API}/ISteamChartsService/GetGamesByConcurrentPlayers/v1/`,
  search: (term: string) =>
    `${STEAM_STORE}/api/storesearch/?term=${encodeURIComponent(term)}&l=${STEAM_LANGUAGE}&cc=${STEAM_COUNTRY}`,
};

/** Everything a game page shows, apart from its DLC and similar-game cards. */
export function gamePageUrls(appid: number): string[] {
  return [
    steamUrls.storeItem(appid),
    steamUrls.similarGames(appid),
    steamUrls.tagNames(),
    steamUrls.categoryNames(),
    steamUrls.players(appid),
    steamUrls.concurrentChart(),
    steamUrls.achievements(appid),
    steamUrls.reviews(appid),
    steamUrls.reviewHistogram(appid),
    steamUrls.news(appid),
    steamUrls.deckReport(appid),
    steamUrls.frameRates(appid),
  ];
}

/** One Steam answer as the Worker passes it on: URL, HTTP status, JSON. */
export type SteamAnswer = [url: string, status: number, body: unknown];
