import {
  DeckCompat,
  DeckCompatCategory,
  NamedTag,
  ReviewRollup,
  StoreAssets,
  StoreItem,
} from "./types";

export const STORE_ASSET_CDN =
  "https://shared.akamai.steamstatic.com/store_item_assets/";
export const COMMUNITY_IMAGE_CDN =
  "https://cdn.akamai.steamstatic.com/steamcommunity/public/images/apps/";

/** Only numeric Steam app ids are valid route params. */
export function parseAppId(value: string): number | undefined {
  if (!/^\d{1,10}$/.test(value)) return;
  const id = Number(value);
  return id > 0 ? id : undefined;
}

/** Builds a full CDN url for an asset key from GetItems `assets`. */
export function storeAssetUrl(
  assets: StoreAssets | undefined,
  key: keyof Omit<StoreAssets, "asset_url_format">,
): string | undefined {
  const file = assets?.[key];
  if (!assets || typeof file !== "string" || !file) return;
  return STORE_ASSET_CDN + assets.asset_url_format.replace("${FILENAME}", file);
}

/** Screenshot paths are already relative to the store CDN. */
export function storeFileUrl(path: string): string {
  return STORE_ASSET_CDN + path;
}

/** Trailer poster images live on the store CDN, via the trailer's url format. */
export function trailerPosterUrl(urlFormat: string, filename: string): string {
  return STORE_ASSET_CDN + urlFormat.replace("${FILENAME}", filename);
}

/** Trailer videos (HLS streams, preview clips) live on a separate video CDN. */
export const TRAILER_VIDEO_CDN =
  "https://video.akamai.steamstatic.com/store_trailers/";

export function trailerVideoUrl(path: string): string {
  return TRAILER_VIDEO_CDN + path;
}

export type Rarity = "ultra-rare" | "very-rare" | "rare" | "uncommon" | "common";

export const RARITY_LABELS: Record<Rarity, string> = {
  "ultra-rare": "Ultra rare",
  "very-rare": "Very rare",
  rare: "Rare",
  uncommon: "Uncommon",
  common: "Common",
};

/** Buckets a global unlock percentage into a rarity tier. */
export function rarityOf(percent: number): Rarity {
  if (percent < 5) return "ultra-rare";
  if (percent < 10) return "very-rare";
  if (percent < 25) return "rare";
  if (percent < 50) return "uncommon";
  return "common";
}

/** Positive share (0–100) across a list of buckets; undefined when empty. */
export function positivePercent(rollups: ReviewRollup[]): number | undefined {
  let up = 0;
  let down = 0;
  for (const r of rollups) {
    up += r.recommendations_up;
    down += r.recommendations_down;
  }
  return up + down ? Math.round((up / (up + down)) * 100) : undefined;
}

export function achievementIconUrl(appid: number, icon: string): string {
  return `${COMMUNITY_IMAGE_CDN}${appid}/${icon}`;
}

export function storePageUrl(appid: number): string {
  return `https://store.steampowered.com/app/${appid}`;
}

const compactNumber = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const fullNumber = new Intl.NumberFormat("en-US");

export function formatCompact(value: number): string {
  return compactNumber.format(value);
}

export function formatNumber(value: number): string {
  return fullNumber.format(value);
}

export function formatDate(unixSeconds: number | undefined): string | undefined {
  if (!unixSeconds) return;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(unixSeconds * 1000));
}

/**
 * "25 Dec 2026, 14:05 UTC". Dates live numbers so readers and AI answers
 * can tell how fresh they are.
 */
export function formatUtcTimestamp(date: Date): string {
  const text = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "UTC",
  }).format(date);
  return `${text} UTC`;
}

/** Minutes (as Steam reports playtime) to a short "123 h" label. */
export function formatPlaytime(minutes: number | undefined): string | undefined {
  if (minutes === undefined) return;
  const hours = minutes / 60;
  return hours < 1 ? `${minutes} min` : `${formatNumber(Math.round(hours))} h`;
}

export const DECK_LABELS: Record<DeckCompat, string> = {
  [DeckCompatCategory.Unknown]: "Unknown",
  [DeckCompatCategory.Unsupported]: "Unsupported",
  [DeckCompatCategory.Playable]: "Playable",
  [DeckCompatCategory.Verified]: "Verified",
};

/** "#SteamDeckVerified_TestResult_InterfaceTextIsLegible" -> "Interface text is legible" */
export function humanizeDeckToken(token: string): string {
  const raw = token.split("_").pop() ?? token;
  const words = raw.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Joins GetItems tag weights with the global tag-name lookup, heaviest first. */
export function nameTags(
  item: StoreItem,
  tagNames: Map<number, string>,
  limit = 20,
): NamedTag[] {
  return (item.tags ?? [])
    .map((tag) => ({ ...tag, name: tagNames.get(tag.tagid) ?? "" }))
    .filter((tag) => tag.name)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, limit);
}

/** Positive share (0–100) for one histogram bucket; undefined when empty. */
export function rollupPositivePercent(rollup: ReviewRollup): number | undefined {
  const total = rollup.recommendations_up + rollup.recommendations_down;
  if (!total) return;
  return Math.round((rollup.recommendations_up / total) * 100);
}

/** Strips Steam BBCode/HTML from news bodies for a plain-text preview. */
export function plainText(input: string, maxLength = 220): string {
  const text = input
    .replace(/\[[^\]]+\]/g, " ")
    .replace(/<[^>]+>/g, " ")
    // Steam image placeholders ({STEAM_CLAN_IMAGE}, {STEAM_CLAN_LOC_IMAGE})
    // and bare links are noise in a text preview.
    .replace(/\{STEAM_[A-Z_]+\}\S*/g, " ")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/\\/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > maxLength
    ? `${text.slice(0, maxLength).trimEnd()}…`
    : text;
}
