import { getWeeklyTopSellers } from "@/components/game-details/api";
import { GameRankTable, type GameRankRow } from "@/components/lists/GameRankTable";
import { ListPage } from "@/components/lists/ListPage";
import {
  DiscountCell,
  euros,
  itemImage,
  PriceCell,
  ReviewMeta,
} from "@/components/lists/rows";
import { getSpecialsData } from "@/components/overview/top-sellers/api";
import { itemListJsonLd, JsonLd, pageMetadata } from "@/shared/seo";
import { gameDetailsPath } from "@/shared/utils";

export const dynamic = "force-static";
export const revalidate = 3600;

const TITLE = "Best Steam Deals Today";

export const metadata = pageMetadata({
  title: "Best Steam Deals Today: Popular Games on Sale",
  description:
    "Discounts on Steam's most popular games right now: top sellers on sale plus Steam's featured specials, with sale price, original price and reviews.",
  path: "/deals",
});

interface Deal {
  row: GameRankRow;
  discount: number;
  final: number;
}

/**
 * Popular games only: this week's top sellers that are discounted, then
 * Steam's featured specials. A raw "everything on sale" list is mostly
 * shovelware, which helps neither visitors nor search.
 */
async function getDeals(): Promise<Deal[]> {
  const [sellers, specials] = await Promise.all([
    getWeeklyTopSellers(100),
    getSpecialsData(),
  ]);
  const deals = new Map<number, Deal>();

  for (const { appid, item } of sellers) {
    const price = item?.best_purchase_option;
    const final = Number(price?.final_price_in_cents);
    const original = Number(price?.original_price_in_cents);
    if (!item || !price?.discount_pct || !Number.isFinite(final)) continue;
    deals.set(appid, {
      discount: price.discount_pct,
      final,
      row: {
        appid,
        name: item.name,
        image: itemImage(item),
        meta: <ReviewMeta item={item} />,
        cells: [
          <DiscountCell key="discount" percent={price.discount_pct} />,
          <PriceCell
            key="price"
            final={final}
            original={Number.isFinite(original) ? original : undefined}
          />,
        ],
      },
    });
  }

  for (const special of specials ?? []) {
    if (deals.has(special.id) || !special.discount_percent) continue;
    deals.set(special.id, {
      discount: special.discount_percent,
      final: special.final_price,
      row: {
        appid: special.id,
        name: special.name,
        image: special.header_image,
        meta: <span>Featured special</span>,
        cells: [
          <DiscountCell key="discount" percent={special.discount_percent} />,
          <PriceCell
            key="price"
            final={special.final_price}
            original={special.original_price}
          />,
        ],
      },
    });
  }

  return [...deals.values()];
}

export default async function DealsPage() {
  const deals = await getDeals();
  const deepest = deals.reduce<Deal | undefined>(
    (best, deal) => (!best || deal.discount > best.discount ? deal : best),
    undefined,
  );

  return (
    <ListPage
      path="/deals"
      title={TITLE}
      source={{
        label: "Steam store specials",
        href: "https://store.steampowered.com/specials",
      }}
      summary={
        deepest && (
          <p>
            {deals.length} popular Steam games are on sale right now. The
            biggest discount is{" "}
            <strong className="font-semibold text-foreground">
              {deepest.row.name}
            </strong>{" "}
            at {deepest.discount}% off, down to {euros(deepest.final)}. Games
            are listed in order of how well they sell on Steam this week.
          </p>
        )
      }
    >
      <JsonLd
        data={itemListJsonLd(
          TITLE,
          deals.map(({ row }) => ({
            name: row.name,
            href: gameDetailsPath(row.appid, row.name),
          })),
        )}
      />
      {deals.length ? (
        <GameRankTable
          id="deals"
          title="Popular games on sale"
          columns={[
            { label: "Sale", width: "w-[4.25rem]" },
            { label: "Price", width: "w-[5.5rem]" },
          ]}
          rows={deals.map(({ row }) => row)}
        />
      ) : (
        <p className="text-muted-foreground">
          No popular games are on sale right now. Check back soon.
        </p>
      )}
    </ListPage>
  );
}
