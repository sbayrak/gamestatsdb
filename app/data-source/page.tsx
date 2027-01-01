import Layout from "@/components/layout/Layout";
import { pageMetadata } from "@/shared/seo";

export const metadata = pageMetadata({
  title: "Data Source",
  description:
    "Where GamestatsDB's numbers come from: player counts, charts, prices, reviews and achievements, read from Steam's public APIs, from every 5 minutes to once a day.",
  path: "/data-source",
});

/** Mirrors `revalidate` on the chart pages (1h) and game pages (1 day), and /api/players. */
const DATA_SOURCES = [
  { data: "Players online now", source: "Steam Web API: current players per game", refresh: "Every 5 minutes" },
  { data: "Today's rank and peak by concurrent players", source: "Steam Charts: games by concurrent players", refresh: "Every day" },
  { data: "Most played games (daily peak, last week's rank)", source: "Steam Charts: most played games", refresh: "Every hour" },
  { data: "Weekly top sellers", source: "Steam store: weekly top sellers by revenue", refresh: "Every hour" },
  { data: "Prices and discounts in the charts and deals", source: "Steam store", refresh: "Every hour" },
  { data: "Prices on game pages", source: "Steam store", refresh: "Every day" },
  { data: "Review score and review history", source: "Steam user reviews", refresh: "Every day" },
  { data: "Achievements and global unlock rates", source: "Steam Web API: game achievements", refresh: "Every day" },
  { data: "News and updates", source: "Steam community announcements", refresh: "Every day" },
  { data: "Steam Deck status and frame-rate reports", source: "Steam Deck compatibility and performance reports", refresh: "Every day" },
];

export default function DataSourcePage() {
  return (
    <Layout className="w-full py-10 sm:py-14">
      <article className="max-w-3xl rounded-xl border border-border/60 bg-card p-6 sm:p-10">
        <h1 className="text-brand-gradient mb-6 pb-1 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">Data Source</h1>
        <div className="space-y-4 text-base leading-relaxed text-foreground/80">
          <p>
            All the statistics, player counts, and game information displayed on
            GamestatsDB are sourced directly from the{" "}
            <strong className="font-semibold text-foreground">
              Steam Web API
            </strong>{" "}
            and public data available on the Steam platform.
          </p>
          <p>
            We query these endpoints periodically to provide you with the most
            up-to-date and accurate representation of gaming trends, player
            engagement, and top sellers.
          </p>
          <h2 className="pt-4 text-xl font-semibold text-foreground">
            Where each number comes from
          </h2>
          <p>
            Every figure is read from a public Steam endpoint, cached, and
            refreshed about as often as shown below. Game pages say when their
            Steam data was last read.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border/70 text-foreground">
                  <th className="py-2 pr-4 font-semibold">Data</th>
                  <th className="py-2 pr-4 font-semibold">Steam source</th>
                  <th className="py-2 font-semibold">Refreshed</th>
                </tr>
              </thead>
              <tbody>
                {DATA_SOURCES.map((row) => (
                  <tr key={row.data} className="border-b border-border/40 align-top">
                    <td className="py-2 pr-4 text-foreground">{row.data}</td>
                    <td className="py-2 pr-4">{row.source}</td>
                    <td className="py-2 whitespace-nowrap">{row.refresh}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Prices come from the German Steam storefront, so they are shown in
            euros.
          </p>
          <p>
            Because we rely on third-party APIs, occasional discrepancies or
            delays in data updates may occur if the upstream services experience
            downtime or rate limiting. We do our best to ensure the integrity
            and freshness of the data presented here.
          </p>
        </div>
      </article>
    </Layout>
  );
}
