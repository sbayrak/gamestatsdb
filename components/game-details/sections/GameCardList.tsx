import Image from "next/image";
import Link from "next/link";
import { getSimilarGames, getStoreCards } from "../api";
import { StoreItem } from "../types";
import { gameDetailsPath } from "@/shared/utils";
import { storeAssetUrl } from "../utils";
import { cn } from "@/lib/utils";
import { scoreTone } from "./KeyStats";
import { EmptyState, Section } from "./Section";

function CardPrice({ item }: { item: StoreItem }) {
  const price = item.best_purchase_option;
  if (item.is_free) return <span className="text-xs font-medium text-foreground">Free</span>;
  if (!price?.formatted_final_price) return null;
  return (
    <span className="flex items-center gap-1.5">
      {!!price.discount_pct && (
        <span className="num rounded bg-positive/15 px-1 text-[0.6875rem] font-semibold text-positive">
          -{price.discount_pct}%
        </span>
      )}
      <span className="num text-xs font-medium text-foreground">{price.formatted_final_price}</span>
    </span>
  );
}

/**
 * `nofollow`: every card leads to a page with more cards, so crawlers could
 * walk from the sitemap's games into Steam's 150k+ apps and DLC, each one a
 * page to build. Popular games are in the sitemap and charts anyway.
 */
function GameCard({ item }: { item: StoreItem }) {
  const image =
    storeAssetUrl(item.assets, "header") ??
    storeAssetUrl(item.assets, "main_capsule");
  const reviews = item.reviews?.summary_filtered;

  return (
    <li>
      <Link
        href={gameDetailsPath(item.id, item.name)}
        prefetch={false}
        rel="nofollow"
        className="glow-card group flex h-full flex-col gap-2.5 rounded-lg border border-transparent p-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <div className="relative aspect-[460/215] overflow-hidden rounded-md bg-muted">
          {image && (
            <Image
              src={image}
              alt=""
              fill
              sizes="(min-width: 1024px) 20vw, 45vw"
              className="object-cover"
            />
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-1 px-0.5 pb-1">
          <p className="truncate text-sm font-medium text-foreground group-hover:text-primary">
            {item.name}
          </p>
          <div className="flex items-center justify-between gap-2">
            {reviews && (
              <span className="truncate text-xs text-muted-foreground">
                {reviews.review_count > 0 && (
                  <span className={cn("num font-medium", scoreTone(reviews.percent_positive))}>
                    {reviews.percent_positive}%{" "}
                  </span>
                )}
                {reviews.review_score_label}
              </span>
            )}
            <CardPrice item={item} />
          </div>
        </div>
      </Link>
    </li>
  );
}

function CardGrid({ items }: { items: StoreItem[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((item) => (
        <GameCard key={item.id} item={item} />
      ))}
    </ul>
  );
}

export async function DlcSection({ item }: { item: StoreItem }) {
  const dlc = item.extra_details?.dlc_for_purchase;
  if (!dlc?.dlc?.length) return null;

  const cards = await getStoreCards(dlc.dlc.map((d) => d.appid));

  return (
    <Section
      id="dlc"
      title="DLC"
      aside={
        <span className="num">
          {dlc.dlc_count ?? dlc.dlc.length} items
          {dlc.formatted_total_price && ` · ${dlc.formatted_total_price} total`}
        </span>
      }
    >
      {cards.length ? <CardGrid items={cards} /> : <EmptyState>DLC details unavailable.</EmptyState>}
    </Section>
  );
}

export async function SimilarGamesSection({ appid }: { appid: number }) {
  const games = await getSimilarGames(appid, 8);

  return (
    <Section id="similar" title="More like this">
      {games.length ? (
        <CardGrid items={games} />
      ) : (
        <EmptyState>No similar games found.</EmptyState>
      )}
    </Section>
  );
}
