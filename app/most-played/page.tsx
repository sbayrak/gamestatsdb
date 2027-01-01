import { ListPage } from "@/components/lists/ListPage";
import { Trending } from "@/components/overview";
import { getTrendingGames } from "@/components/overview/trending/api";
import { formatNumber } from "@/components/game-details/utils";
import { itemListJsonLd, JsonLd, pageMetadata } from "@/shared/seo";
import { gameDetailsPath } from "@/shared/utils";

export const dynamic = "force-static";
export const revalidate = 3600;

const TITLE = "Most Played Steam Games Right Now";

export const metadata = pageMetadata({
  title: "Most Played Steam Games Today: Top 100",
  description:
    "The 100 most played games on Steam today, with each game's daily peak players, last week's rank, platforms and price. Updated every hour.",
  path: "/most-played",
});

export default async function MostPlayedPage() {
  const games = await getTrendingGames(100);
  const [first, second, third] = games;

  return (
    <ListPage
      path="/most-played"
      title={TITLE}
      source={{
        label: "Steam Charts, most played",
        href: "https://store.steampowered.com/charts/mostplayed",
      }}
      summary={
        first && (
          <p>
            <strong className="font-semibold text-foreground">{first.name}</strong>{" "}
            is the most played game on Steam today, with a daily peak of{" "}
            {formatNumber(first.peak_in_game)} players online at once.
            {second && third
              ? ` ${second.name} and ${third.name} round out the top three.`
              : ""}{" "}
            This is Steam&apos;s own chart of the 100 most played games of the
            day, with each game&apos;s peak number of players online at the
            same time.
          </p>
        )
      }
    >
      <JsonLd
        data={itemListJsonLd(
          TITLE,
          games.map((game) => ({
            name: game.name,
            href: gameDetailsPath(game.appid, game.name),
          })),
        )}
      />
      <Trending limit={100} title="Top 100 today" href={null} />
    </ListPage>
  );
}
