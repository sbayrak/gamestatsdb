import Image from "next/image";
import { ExternalLink } from "lucide-react";
import { ReactNode } from "react";
import { NamedTag, StoreItem } from "../types";
import { formatDate, storeAssetUrl, storePageUrl } from "../utils";

/**
 * Per-game ambient tint: a tiny capsule image, blurred and saturated, sits
 * behind the hero and the first panels so each game picks up its own colors.
 * Brand amber stays reserved for buttons and highlights.
 */
export function AmbientGlow({ item }: { item: StoreItem }) {
  const src =
    storeAssetUrl(item.assets, "small_capsule") ??
    storeAssetUrl(item.assets, "header");
  if (!src) return null;

  return (
    <div
      aria-hidden="true"
      className="ambient-glow pointer-events-none absolute inset-x-0 top-0 -z-20 h-[1100px] overflow-hidden"
    >
      <Image
        src={src}
        alt=""
        fill
        sizes="64px"
        className="scale-125 object-cover opacity-45 blur-[90px] saturate-150"
      />
    </div>
  );
}

function releaseLabel(item: StoreItem): string | undefined {
  if (item.release?.is_coming_soon) {
    return item.release.coming_soon_display ?? "Coming soon";
  }
  return formatDate(item.release?.steam_release_date);
}

/** Compact cinematic header: key art backdrop, cover, title, price. */
export function GameHero({
  item,
  tags,
  breadcrumb,
}: {
  item: StoreItem;
  tags: NamedTag[];
  /** Shown above the title, over the backdrop. */
  breadcrumb?: ReactNode;
}) {
  const backdrop =
    storeAssetUrl(item.assets, "library_hero") ??
    storeAssetUrl(item.assets, "page_background");
  const cover =
    storeAssetUrl(item.assets, "library_capsule_2x") ??
    storeAssetUrl(item.assets, "library_capsule");
  const price = item.best_purchase_option;
  const developers = item.basic_info?.developers?.map((d) => d.name) ?? [];
  const released = releaseLabel(item);
  const hasDiscount = !!price?.discount_pct;

  return (
    <header className="relative isolate overflow-hidden">
      {backdrop && (
        <Image
          src={backdrop}
          alt=""
          fill
          priority
          sizes="100vw"
          className="hero-backdrop -z-10 object-cover object-[center_30%] opacity-70"
        />
      )}
      {/* Keeps text legible on bright art: darker toward the left and bottom. */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-background/95 via-background/60 to-background/10" />

      {breadcrumb && (
        <div className="mx-auto w-full max-w-7xl px-4 pt-4 sm:px-6 sm:pt-5">
          {breadcrumb}
        </div>
      )}

      <div
        className={`mx-auto flex w-full max-w-7xl items-end gap-4 px-4 pb-20 sm:gap-6 sm:px-6 sm:pb-24 ${
          breadcrumb ? "pt-6 sm:pt-10" : "pt-10 sm:pt-16"
        }`}
      >
        {cover && (
          <div className="relative aspect-[2/3] w-24 shrink-0 overflow-hidden rounded-lg bg-muted shadow-2xl shadow-black/60 ring-1 ring-white/10 sm:w-36 lg:w-44">
            <Image
              src={cover}
              alt={`${item.name} cover art`}
              fill
              priority
              sizes="(min-width: 1024px) 176px, (min-width: 640px) 144px, 96px"
              className="object-cover"
            />
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:gap-3">
          {(item.is_early_access || tags.length > 0) && (
            <ul className="flex flex-wrap gap-1.5" aria-label="Top tags">
              {item.is_early_access && (
                <li className="rounded bg-primary/15 px-2 py-0.5 text-xs font-medium text-primary">
                  Early Access
                </li>
              )}
              {tags.slice(0, 3).map((tag) => (
                <li
                  key={tag.tagid}
                  className="rounded bg-white/10 px-2 py-0.5 text-xs text-foreground/90 backdrop-blur-sm"
                >
                  {tag.name}
                </li>
              ))}
            </ul>
          )}

          <h1 className="text-[1.75rem] font-semibold leading-[1.1] tracking-[-0.02em] text-foreground sm:text-5xl">
            {item.name}
          </h1>

          <p className="text-sm text-foreground/75">
            {[developers.join(", "), released].filter(Boolean).join(" · ")}
          </p>

          {item.basic_info?.short_description && (
            <p className="hidden max-w-2xl text-[0.9375rem] text-foreground/70 md:line-clamp-2">
              {item.basic_info.short_description}
            </p>
          )}
        </div>

        <div className="hidden shrink-0 flex-col items-end gap-2.5 md:flex">
          <PriceTag item={item} hasDiscount={hasDiscount} />
          <a
            href={storePageUrl(item.id)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            View on Steam
            <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>
  );
}

function PriceTag({
  item,
  hasDiscount,
}: {
  item: StoreItem;
  hasDiscount: boolean;
}) {
  const price = item.best_purchase_option;
  if (item.is_free) {
    return <span className="text-xl font-semibold text-foreground">Free to play</span>;
  }
  if (!price?.formatted_final_price) return null;

  return (
    <div className="flex items-center gap-2">
      {hasDiscount && (
        <span className="num rounded bg-positive/15 px-1.5 py-0.5 text-sm font-semibold text-positive">
          -{price.discount_pct}%
        </span>
      )}
      {hasDiscount && price.formatted_original_price && (
        <s className="num text-sm text-foreground/60">
          {price.formatted_original_price}
        </s>
      )}
      <span className="num text-2xl font-semibold text-foreground">
        {price.formatted_final_price}
      </span>
    </div>
  );
}

/** Compact store link for the sticky section bar, visible while scrolling. */
export function StickySteamLink({ appid }: { appid: number }) {
  return (
    <a
      href={storePageUrl(appid)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span className="sm:hidden">Steam</span>
      <span className="hidden sm:inline">View on Steam</span>
      <ExternalLink className="size-3.5" aria-hidden="true" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

/** Price + CTA for small screens, where the hero has no room for them. */
export function MobilePurchaseBar({ item }: { item: StoreItem }) {
  return (
    <div className="flex items-center justify-between gap-3 md:hidden">
      <PriceTag item={item} hasDiscount={!!item.best_purchase_option?.discount_pct} />
      <a
        href={storePageUrl(item.id)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground"
      >
        View on Steam
        <ExternalLink className="size-4" aria-hidden="true" />
      </a>
    </div>
  );
}
