import Layout from "@/components/layout/Layout";
import { pageMetadata } from "@/shared/seo";

export const metadata = pageMetadata({
  title: "About GamestatsDB",
  description:
    "GamestatsDB is an independent site that tracks Steam: live player counts, most played games, top sellers, deals, reviews and achievements for every game.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <Layout className="w-full py-10 sm:py-14">
      <article className="max-w-3xl rounded-xl border border-border/60 bg-card p-6 sm:p-10">
        <h1 className="text-brand-gradient mb-6 pb-1 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
          About GamestatsDB
        </h1>
        <div className="space-y-4 text-base leading-relaxed text-foreground/80">
          <p>
            Welcome to GamestatsDB, your premier destination for comprehensive
            Steam game statistics and player trends.
          </p>
          <p>
            Our mission is to provide gamers, developers, and industry analysts
            with accurate, up-to-date insights into the gaming landscape.
            Whether you are tracking the rise of a new indie darling or
            monitoring the enduring popularity of classic titles, our platform
            offers the tools you need.
          </p>
          <p>
            We believe that data driven insights can help everyone understand
            the evolving gaming ecosystem better.
          </p>
        </div>
      </article>
    </Layout>
  );
}
