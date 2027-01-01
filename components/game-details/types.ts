/**
 * Types for the Steam endpoints behind the game details page.
 * Only the fields we read are typed; Steam returns many more.
 */

// ---------------------------------------------------------------------------
// IStoreBrowseService/GetItems
// ---------------------------------------------------------------------------

export interface StoreCreator {
  name: string;
  creator_clan_account_id?: number;
}

export interface StoreAssets {
  /** e.g. "steam/apps/1245620/${FILENAME}?t=1790290043" */
  asset_url_format: string;
  main_capsule?: string;
  small_capsule?: string;
  header?: string;
  hero_capsule?: string;
  library_capsule?: string;
  library_capsule_2x?: string;
  library_hero?: string;
  library_hero_2x?: string;
  page_background?: string;
  raw_page_background?: string;
  community_icon?: string;
}

export interface StoreReviewSummary {
  review_count: number;
  percent_positive: number;
  review_score: number;
  review_score_label: string;
}

export interface StorePurchaseOption {
  packageid?: number;
  bundleid?: number;
  purchase_option_name: string;
  final_price_in_cents?: string;
  original_price_in_cents?: string;
  formatted_final_price?: string;
  formatted_original_price?: string;
  discount_pct?: number;
  active_discounts?: Array<{
    discount_amount: string;
    discount_description?: string;
    discount_end_date?: number;
  }>;
  is_edition?: boolean;
  included_game_count?: number;
}

export interface StoreScreenshot {
  /** Path relative to the store asset CDN. */
  filename: string;
  ordinal: number;
}

export interface StoreTrailerFile {
  filename: string;
  type: string;
}

export interface StoreTrailer {
  trailer_name: string;
  trailer_url_format: string;
  trailer_id: number;
  screenshot_medium?: string;
  screenshot_full?: string;
  microtrailer?: StoreTrailerFile[];
  /** Streams on the video CDN: dash_av1, dash_h264, hls_h264. */
  adaptive_trailers?: Array<{ cdn_path: string; encoding: string }>;
  all_ages?: boolean;
}

export interface StoreSupportedLanguage {
  elanguage: number;
  supported: boolean;
  full_audio: boolean;
  subtitles: boolean;
}

export interface StoreRequirementSpec {
  os_version?: string;
  processor?: string;
  memory?: { amount: string; units: string };
  graphics?: string;
  directx?: string;
  storage?: { amount: string; units: string };
  sound_card?: string;
  additional_notes?: string;
}

export interface StoreRequirementsPlatform {
  /** 1 = Windows, 2 = macOS, 3 = Linux / SteamOS */
  platform: number;
  minimum?: StoreRequirementSpec;
  recommended?: StoreRequirementSpec;
  requires_64bit?: boolean;
}

export interface StoreExtraDetails {
  steam_award?: Array<{
    voteid: number;
    award_year: number;
    localization?: { title: string };
  }>;
  press_review?: Array<{
    quote: string;
    score?: string;
    site: string;
    url?: string;
  }>;
  metacritic?: { score: number; url: string };
  system_requirements?: { platforms: StoreRequirementsPlatform[] };
  dlc_for_purchase?: {
    /** Missing on DLC packs, which only have `dependencies`. */
    dlc?: Array<{ appid: number; packageid?: number }>;
    dlc_count?: number;
    formatted_total_price?: string;
  };
  links_and_info?: {
    genreids?: number[];
    achievements_visible?: boolean;
    achievement_count?: number;
  };
}

/** Steam Deck / SteamOS compatibility category used across Steam APIs. */
export const DeckCompatCategory = {
  Unknown: 0,
  Unsupported: 1,
  Playable: 2,
  Verified: 3,
} as const;
export type DeckCompat =
  (typeof DeckCompatCategory)[keyof typeof DeckCompatCategory];

export interface StoreItem {
  /** 1 = success. Anything else means the app wasn't found or isn't visible. */
  success: number;
  visible?: boolean;
  id: number;
  appid?: number;
  name: string;
  /** 0 = game, 4 = DLC, ... */
  type?: number;
  is_free?: boolean;
  is_early_access?: boolean;
  store_url_path?: string;
  content_descriptorids?: number[];
  tagids?: number[];
  tags?: Array<{ tagid: number; weight: number }>;
  categories?: {
    supported_player_categoryids?: number[];
    feature_categoryids?: number[];
    controller_categoryids?: number[];
  };
  reviews?: {
    summary_filtered?: StoreReviewSummary;
    summary_language_specific?: StoreReviewSummary;
  };
  basic_info?: {
    short_description?: string;
    publishers?: StoreCreator[];
    developers?: StoreCreator[];
    franchises?: StoreCreator[];
  };
  release?: {
    steam_release_date?: number;
    original_release_date?: number;
    is_coming_soon?: boolean;
    coming_soon_display?: string;
    custom_release_date_message?: string;
  };
  platforms?: {
    windows?: boolean;
    mac?: boolean;
    steamos_linux?: boolean;
    vr_support?: Record<string, boolean>;
    steam_deck_compat_category?: DeckCompat;
    steam_os_compat_category?: DeckCompat;
  };
  game_rating?: {
    rating?: string;
    agency?: number;
    required_age?: number;
    image_url?: string;
  };
  assets?: StoreAssets;
  best_purchase_option?: StorePurchaseOption;
  purchase_options?: StorePurchaseOption[];
  screenshots?: {
    all_ages_screenshots?: StoreScreenshot[];
    mature_content_screenshots?: StoreScreenshot[];
  };
  trailers?: { highlights?: StoreTrailer[]; other_trailers?: StoreTrailer[] };
  supported_languages?: StoreSupportedLanguage[];
  extra_details?: StoreExtraDetails;
}

export interface GetItemsResponse {
  response: { store_items?: StoreItem[] };
}

// ---------------------------------------------------------------------------
// Lookup tables
// ---------------------------------------------------------------------------

export interface GetTagListResponse {
  response: { tags?: Array<{ tagid: number; name: string }> };
}

export interface GetStoreCategoriesResponse {
  response: {
    categories?: Array<{
      categoryid: number;
      type: number;
      display_name: string;
      image_url?: string;
    }>;
  };
}

// ---------------------------------------------------------------------------
// Players, achievements, reviews, news, deck, performance
// ---------------------------------------------------------------------------

export interface CurrentPlayersResponse {
  response: { player_count?: number; result: number };
}

export interface ConcurrentChartResponse {
  response: {
    last_update?: number;
    ranks?: Array<{
      rank: number;
      appid: number;
      concurrent_in_game: number;
      peak_in_game: number;
    }>;
  };
}

export interface WeeklyTopSeller {
  rank: number;
  appid: number;
  /** 0 when the game is new to the chart this week. */
  last_week_rank?: number;
  consecutive_weeks?: number;
  item?: StoreItem;
}

export interface WeeklyTopSellersResponse {
  response: {
    start_date?: number;
    ranks?: WeeklyTopSeller[];
  };
}

export interface Achievement {
  internal_name: string;
  localized_name: string;
  localized_desc: string;
  /** File name; see achievementIconUrl(). */
  icon: string;
  icon_gray: string;
  hidden: boolean;
  /** Percent as a string, e.g. "10.4". */
  player_percent_unlocked: string;
}

export interface GameAchievementsResponse {
  response: { achievements?: Achievement[] };
}

export interface ReviewQuerySummary {
  review_score: number;
  review_score_desc: string;
  total_positive: number;
  total_negative: number;
  total_reviews: number;
}

export interface Review {
  recommendationid: string;
  author: {
    steamid: string;
    num_reviews?: number;
    playtime_forever?: number;
    playtime_at_review?: number;
  };
  language: string;
  review: string;
  timestamp_created: number;
  voted_up: boolean;
  votes_up: number;
  votes_funny: number;
  steam_purchase?: boolean;
  received_for_free?: boolean;
  written_during_early_access?: boolean;
}

export interface AppReviewsResponse {
  response: {
    query_summary?: ReviewQuerySummary;
    reviews?: Review[];
    cursor?: string;
  };
}

export interface ReviewRollup {
  /** Unix seconds, start of the bucket. */
  date: number;
  recommendations_up: number;
  recommendations_down: number;
}

export interface ReviewHistogramResponse {
  success: number;
  results?: {
    start_date: number;
    end_date: number;
    rollup_type?: string;
    rollups: ReviewRollup[];
    recent?: ReviewRollup[];
  };
}

export interface NewsItem {
  gid: string;
  title: string;
  url: string;
  author?: string;
  contents: string;
  feedlabel?: string;
  date: number;
}

export interface NewsResponse {
  appnews?: { appid: number; newsitems?: NewsItem[] };
}

export interface DeckReportItem {
  /** 4 = pass, 3 = note, 2 = issue, 1 = fail (undocumented). */
  display_type: number;
  loc_token: string;
}

export interface DeckReportResponse {
  success: number;
  results?: {
    appid: number;
    resolved_category: DeckCompat;
    resolved_items?: DeckReportItem[];
    steamos_resolved_category?: DeckCompat;
    steamos_resolved_items?: DeckReportItem[];
  };
}

export interface FrameRateCluster {
  clusterid: string;
  report_days: number;
  report_count: string;
  mean_frame_rate: number;
  frame_rate_histogram?: number[];
  last_updated?: number;
}

export interface FrameRateResponse {
  response: { frame_rates?: FrameRateCluster[] };
}

export interface MoreLikeThisResponse {
  response: { ids?: Array<{ appid: number }> };
}

// ---------------------------------------------------------------------------
// Page-level shapes
// ---------------------------------------------------------------------------

export interface NamedTag {
  tagid: number;
  name: string;
  weight: number;
}
