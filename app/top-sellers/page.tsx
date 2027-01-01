import { getWeeklyTopSellers } from "@/components/game-details/api";
import { GameRankTable } from "@/components/lists/GameRankTable";
import { ListPage } from "@/components/lists/ListPage";
import { itemImage, PriceMeta, RankChange } from "@/components/lists/rows";
import { itemListJsonLd, JsonLd, pageMetadata } from "@/shared/seo";
import { gameDetailsPath } from "@/shared/utils";

export const dynamic = "force-static";
export const revalidate = 3600;

const TITLE = "Steam Top Sellers This Week";

export const metadata = pageMetadata({
  title: "Steam Top Sellers This Week: Top 100",
  description:
    "Steam's 100 best-selling games this week by revenue, with last week's rank, weeks on the chart, price and discounts. Updated every hour.",
  path: "/top-sellers",
});

export default async function TopSellersPage() {
  const sellers = (await getWeeklyTopSellers(100)).flatMap((seller) =>
    seller.item ? [{ ...seller, item: seller.item }] : [],
  );
  const [first, second, third] = sellers;
  const newEntries = sellers.filter((s) => !s.last_week_rank).length;

  return (
    <ListPage
      path="/top-sellers"
      title={TITLE}
      source={{
        label: "Steam Charts, weekly top sellers",
        href: "https://store.steampowered.com/charts/topsellers/global",
      }}
      summary={
        first && (
          <p>
            <strong className="font-semibold text-foreground">
              {first.item.name}
            </strong>{" "}
            is the best-selling game on Steam this week
            {second && third
              ? `, ahead of ${second.item.name} and ${third.item.name}`
              : ""}
            . Steam ranks top sellers by revenue, so free-to-play games appear
            thanks to in-game purchases.
            {newEntries > 0 &&
              ` ${newEntries} ${newEntries === 1 ? "game is" : "games are"} new to the top 100 this week.`}
          </p>
        )
      }
    >
      <JsonLd
        data={itemListJsonLd(
          TITLE,
          sellers.map((s) => ({
            name: s.item.name,
            href: gameDetailsPath(s.appid, s.item.name),
          })),
        )}
      />
      <GameRankTable
        id="top-sellers"
        title="Top 100 by revenue"
        columns={[
          { label: "Last Week", width: "w-[5.5rem]" },
          { label: "Weeks", width: "w-[4.5rem]", desktopOnly: true },
        ]}
        rows={sellers.map((seller) => ({
          appid: seller.appid,
          name: seller.item.name,
          image: itemImage(seller.item),
          rank: seller.rank,
          meta: <PriceMeta item={seller.item} />,
          cells: [
            <RankChange
              key="change"
              rank={seller.rank}
              lastWeek={seller.last_week_rank}
            />,
            <span key="weeks" className="text-sm text-muted-foreground">
              {seller.consecutive_weeks ?? "–"}
            </span>,
          ],
        }))}
      />
    </ListPage>
  );
}
