import { Panel, PanelTitle } from "@/components/ui/panel";
import { getTrendingGames } from "./api";
import TrendingTableRow from "./TrendingTableRow/TrendingTableRow";

interface TrendingProps {
  /** How many games to list (Steam ranks up to 100). */
  limit?: number;
  title?: string;
  /** Where the title links to; null on the full list page itself. */
  href?: string | null;
}

export default async function Trending({
  limit = 10,
  title = "Most Played Games",
  href = "/most-played",
}: TrendingProps = {}) {
  const games = await getTrendingGames(limit);

  return (
    <Panel id="most-played">
      <table className="w-full table-fixed border-collapse text-[0.9375rem]">
        <colgroup>
          <col className="w-[72px] sm:w-[118px]" />
          <col />
          <col className="w-[5.75rem] sm:w-[6.5rem]" />
          <col className="hidden w-[5.5rem] sm:table-column" />
        </colgroup>
        <thead>
          <tr className="align-bottom">
            <th colSpan={2} className="pb-3 text-left font-normal">
              <PanelTitle
                id="most-played-heading"
                title={title}
                href={href ?? undefined}
              />
            </th>
            <th className="pb-3.5 text-right text-sm font-semibold text-foreground">
              Daily Peak
            </th>
            <th className="hidden pb-3.5 pl-2 text-right text-sm font-semibold text-foreground sm:table-cell">
              Last Week
            </th>
          </tr>
        </thead>
        <tbody>
          {games.map((game, index) => (
            <TrendingTableRow
              key={game.appid}
              index={index}
              appid={game.appid}
              name={game.name}
              is_free={game.is_free}
              header_image={game.header_image}
              last_week_rank={game.last_week_rank}
              platforms={game.platforms}
              rank={game.rank}
              peak_in_game={game.peak_in_game}
              price={game.price_overview?.final_formatted}
            />
          ))}
        </tbody>
      </table>
    </Panel>
  );
}
