import Layout from "@/components/layout/Layout";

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
