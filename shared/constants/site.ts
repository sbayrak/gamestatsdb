/* global process -- NEXT_PUBLIC_ vars are inlined by Next at build time */
/** Public origin of the site, without a trailing slash. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.gamestatsdb.com"
).replace(/\/+$/, "");

export const SITE_NAME = "GamestatsDB";

export const SITE_DESCRIPTION =
  "Live Steam stats: player counts, most played games, top sellers, deals, reviews and achievements for every game on Steam, refreshed all day.";

/** Default social share image (1200x630), served by app/og.png/route.tsx. */
export const DEFAULT_OG_IMAGE = "/og.png";

/** Absolute URL for a site path ("/most-played" -> "https://…/most-played"). */
export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
