import { absoluteUrl, SITE_NAME } from "@/shared/constants/site";
import { clampDescription } from "@/shared/seo";
import { getConcurrentRank, getCurrentPlayers, STEAM_COUNTRY } from "./api";
import { NamedTag, StoreItem } from "./types";
import {
  formatCompact,
  formatDate,
  formatNumber,
  formatUtcTimestamp,
  storeAssetUrl,
  storePageUrl,
} from "./utils";

/** Steam store app types we treat differently (0 = game). */
const APP_TYPE_GAME = 0;

/** Search results cut titles off at about 60 characters. */
const TITLE_LIMIT = 60;

/**
 * Page title with the query ("<name> player count") first. The site name
 * is dropped, then "Reviews", when the full title would be cut off.
 */
export function gamePageTitle(name: string): {
  title: string;
  absoluteTitle: boolean;
} {
  const full = `${name} Player Count, Stats & Reviews`;
  if (`${full} | ${SITE_NAME}`.length <= TITLE_LIMIT) {
    return { title: full, absoluteTitle: false };
  }
  return {
    title: full.length <= TITLE_LIMIT ? full : `${name} Player Count & Stats`,
    absoluteTitle: true,
  };
}

/** Store prices come from the DE storefront (see STEAM_COUNTRY). */
const PRICE_CURRENCY = STEAM_COUNTRY === "DE" ? "EUR" : undefined;

function creators(list?: Array<{ name: string }>): string[] {
  return [...new Set((list ?? []).map((c) => c.name).filter(Boolean))];
}

function joinNames(names: string[]): string {
  if (names.length <= 2) return names.join(" and ");
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

/**
 * Meta description built from our own numbers rather than Steam's blurb,
 * which hundreds of other sites copy word for word.
 */
export function gameDescription(item: StoreItem, players?: number): string {
  const reviews = item.reviews?.summary_filtered;
  const parts = [
    players !== undefined
      ? `${item.name} player count: ${formatNumber(players)} playing now on Steam.`
      : `${item.name} Steam stats.`,
    reviews?.review_count
      ? `${reviews.percent_positive}% positive from ${formatCompact(reviews.review_count)} reviews.`
      : undefined,
    "Live players, achievements, Steam Deck status and system requirements.",
  ];
  return clampDescription(parts.filter(Boolean).join(" "));
}

/** Offer for the main purchase option; free games get a price of 0. */
function offerJsonLd(item: StoreItem) {
  const url = storePageUrl(item.id);
  if (item.is_free) {
    return { "@type": "Offer", price: "0", priceCurrency: "EUR", url };
  }
  const cents = Number(item.best_purchase_option?.final_price_in_cents);
  if (!PRICE_CURRENCY || !Number.isFinite(cents) || cents <= 0) return;
  return {
    "@type": "Offer",
    price: (cents / 100).toFixed(2),
    priceCurrency: PRICE_CURRENCY,
    availability: item.release?.is_coming_soon
      ? "https://schema.org/PreOrder"
      : "https://schema.org/InStock",
    url,
  };
}

function isoDate(unixSeconds?: number): string | undefined {
  return unixSeconds
    ? new Date(unixSeconds * 1000).toISOString().slice(0, 10)
    : undefined;
}

/**
 * schema.org VideoGame for the game page, or plain SoftwareApplication for
 * non-games Steam also sells (OBS Studio, Wallpaper Engine, …).
 *
 * No aggregateRating on purpose: the review scores come from Steam, and
 * Google's review-snippet rules forbid marking up ratings collected on
 * another site (it can lead to a manual penalty).
 */
export function videoGameJsonLd(
  item: StoreItem,
  tags: NamedTag[],
  path: string,
) {
  const operatingSystems = [
    item.platforms?.windows && "Windows",
    item.platforms?.mac && "macOS",
    item.platforms?.steamos_linux && "Linux",
  ].filter(Boolean);
  const images = [
    storeAssetUrl(item.assets, "header"),
    storeAssetUrl(item.assets, "library_capsule_2x"),
    storeAssetUrl(item.assets, "library_hero"),
  ].filter(Boolean);
  const developers = creators(item.basic_info?.developers);
  const publishers = creators(item.basic_info?.publishers);
  const offer = offerJsonLd(item);
  const isGame = (item.type ?? APP_TYPE_GAME) === APP_TYPE_GAME;

  return {
    "@context": "https://schema.org",
    "@type": isGame ? ["VideoGame", "SoftwareApplication"] : "SoftwareApplication",
    "@id": `${absoluteUrl(path)}#app`,
    name: item.name,
    url: absoluteUrl(path),
    mainEntityOfPage: absoluteUrl(path),
    sameAs: storePageUrl(item.id),
    ...(images.length && { image: images }),
    ...(item.basic_info?.short_description && {
      description: item.basic_info.short_description,
    }),
    applicationCategory: isGame ? "GameApplication" : "MultimediaApplication",
    ...(isGame && { gamePlatform: ["PC", "Steam"] }),
    ...(operatingSystems.length && {
      operatingSystem: operatingSystems.join(", "),
    }),
    ...(tags.length && { genre: tags.slice(0, 5).map((t) => t.name) }),
    ...(isoDate(item.release?.steam_release_date) && {
      datePublished: isoDate(item.release?.steam_release_date),
    }),
    ...(developers.length && {
      author: developers.map((name) => ({ "@type": "Organization", name })),
    }),
    ...(publishers.length && {
      publisher: publishers.map((name) => ({ "@type": "Organization", name })),
    }),
    ...(offer && { offers: offer }),
  };
}

function releaseSentence(item: StoreItem): string | undefined {
  if (item.release?.is_coming_soon) {
    const when = item.release.coming_soon_display;
    return when ? `It is coming to Steam: ${when}.` : "It is coming soon to Steam.";
  }
  const date = formatDate(item.release?.steam_release_date);
  return date ? `It was released on Steam on ${date}.` : undefined;
}

function creditsSentence(item: StoreItem): string | undefined {
  const developers = creators(item.basic_info?.developers);
  const publishers = creators(item.basic_info?.publishers);
  if (!developers.length && !publishers.length) return;

  const same =
    developers.length === publishers.length &&
    developers.every((d) => publishers.includes(d));
  if (same) return `It is developed and published by ${joinNames(developers)}.`;
  if (!publishers.length) return `It is developed by ${joinNames(developers)}.`;
  if (!developers.length) return `It is published by ${joinNames(publishers)}.`;
  return `It is developed by ${joinNames(developers)} and published by ${joinNames(publishers)}.`;
}

function priceSentence(item: StoreItem): string | undefined {
  if (item.is_free) return "It is free to play.";
  const price = item.best_purchase_option;
  if (!price?.formatted_final_price) return;
  return price.discount_pct
    ? `It costs ${price.formatted_final_price} on Steam right now, ${price.discount_pct}% off.`
    : `It costs ${price.formatted_final_price} on Steam.`;
}

/**
 * The page's key facts in plain sentences. Search engines and AI answers
 * quote text far more readily than numbers spread across stat cards.
 */
export async function GameSummary({ item }: { item: StoreItem }) {
  const [players, chart] = await Promise.all([
    getCurrentPlayers(item.id),
    getConcurrentRank(item.id),
  ]);
  const reviews = item.reviews?.summary_filtered;

  const sentences = [
    players !== undefined &&
      `${item.name} has ${formatNumber(players)} ${players === 1 ? "player" : "players"} on Steam right now${
        chart
          ? `, ranking #${chart.rank} by concurrent players today (peak ${formatNumber(chart.peak_in_game)})`
          : ""
      }.`,
    reviews?.review_count &&
      `Steam users rate it ${reviews.review_score_label}: ${reviews.percent_positive}% of ${formatNumber(reviews.review_count)} reviews are positive.`,
    creditsSentence(item),
    releaseSentence(item),
    priceSentence(item),
  ].filter((s): s is string => !!s);

  if (!sentences.length) return null;

  const asOf = new Date();
  return (
    <p className="max-w-4xl text-[0.9375rem] leading-relaxed text-foreground/75">
      {sentences.join(" ")}{" "}
      <span className="text-muted-foreground">
        (Steam data as of{" "}
        <time dateTime={asOf.toISOString()}>{formatUtcTimestamp(asOf)}</time>.)
      </span>
    </p>
  );
}
