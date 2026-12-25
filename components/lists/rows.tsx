import { TrendingDown, TrendingUp, MoveRight, Sparkles } from "lucide-react";
import Discount from "@/components/overview/top-sellers/components/Discount/Discount";
import type { StoreItem } from "@/components/game-details/types";
import { formatCompact, storeAssetUrl } from "@/components/game-details/utils";

/** Store cents to the site's price format ("€19.99"). */
export function euros(cents: number): string {
  return `€${(cents / 100).toFixed(2)}`;
}

export function itemImage(item: StoreItem): string | undefined {
  return (
    storeAssetUrl(item.assets, "header") ??
    storeAssetUrl(item.assets, "main_capsule")
  );
}

/** "Free", "€19.99" or "-40% €11.99" for the line under a game's name. */
export function PriceMeta({ item }: { item: StoreItem }) {
  if (item.is_free) return <span>Free to play</span>;
  const price = item.best_purchase_option;
  if (!price?.formatted_final_price) return null;
  return (
    <span className="num">
      {price.discount_pct ? `-${price.discount_pct}% ` : ""}
      {price.formatted_final_price}
    </span>
  );
}

/** "92% positive · 1.2M reviews" for the line under a game's name. */
export function ReviewMeta({ item }: { item: StoreItem }) {
  const reviews = item.reviews?.summary_filtered;
  if (!reviews?.review_count) return null;
  return (
    <span>
      <span className="num">{reviews.percent_positive}%</span> positive ·{" "}
      <span className="num">{formatCompact(reviews.review_count)}</span> reviews
    </span>
  );
}

/** Change against last week's rank; "New" when the game just entered. */
export function RankChange({
  rank,
  lastWeek,
}: {
  rank: number;
  lastWeek?: number;
}) {
  if (!lastWeek) {
    return (
      <span className="inline-flex items-center justify-end gap-1 text-sm text-primary">
        <Sparkles className="size-3.5" aria-hidden="true" />
        New
      </span>
    );
  }
  const Icon =
    rank === lastWeek ? MoveRight : rank < lastWeek ? TrendingUp : TrendingDown;
  const tone =
    rank === lastWeek
      ? "text-muted-foreground"
      : rank < lastWeek
        ? "text-positive"
        : "text-negative";
  const label =
    rank === lastWeek ? "Same" : rank < lastWeek ? "Up from" : "Down from";

  return (
    <span className={`inline-flex items-center justify-end gap-1.5 text-sm ${tone}`}>
      <Icon className="size-4" aria-hidden="true" />
      <span className="sr-only">{label} </span>
      {lastWeek}
    </span>
  );
}

export function DiscountCell({ percent }: { percent: number }) {
  return percent ? <Discount discount_percent={percent} /> : null;
}

/** Final price, with the original struck through when discounted. */
export function PriceCell({
  final,
  original,
}: {
  final: number;
  original?: number;
}) {
  return (
    <span className="flex flex-col items-end leading-tight">
      <span className="font-semibold text-foreground">{euros(final)}</span>
      {original !== undefined && original > final && (
        <s className="text-xs text-muted-foreground">{euros(original)}</s>
      )}
    </span>
  );
}
