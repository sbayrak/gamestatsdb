import Layout from "@/components/layout/Layout";
import { pageMetadata } from "@/shared/seo";

export const metadata = pageMetadata({
  title: "Disclaimer",
  description:
    "GamestatsDB is an independent project, not affiliated with or endorsed by Valve or Steam. Game names, art and trademarks belong to their owners.",
  path: "/disclaimer",
});

export default function DisclaimerPage() {
  return (
    <Layout className="w-full py-10 sm:py-14">
      <article className="max-w-3xl rounded-xl border border-border/60 bg-card p-6 sm:p-10">
        <h1 className="text-brand-gradient mb-6 pb-1 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">Disclaimer</h1>
        <div className="space-y-4 text-base leading-relaxed text-foreground/80">
          <p>
            GamestatsDB is a community-driven project and is{" "}
            <strong className="font-semibold text-foreground">
              not affiliated with, associated with, authorized by, endorsed by,
              or in any way officially connected with Valve Corporation, Steam
            </strong>
            , or any of its subsidiaries or its affiliates.
          </p>
          <p>
            The official Steam website can be found at{" "}
            <a
              href="https://store.steampowered.com"
              className="font-medium text-primary underline-offset-2 hover:underline"
            >
              store.steampowered.com
            </a>
            .
          </p>
          <p>
            The names Steam, Valve, as well as related names, marks, emblems and
            images are registered trademarks of their respective owners.
          </p>
          <p>
            The data presented on this website is gathered through public APIs
            and is provided &quot;as is&quot; for informational purposes only.
            We make no representations or warranties of any kind, express or
            implied, about the completeness, accuracy, reliability, suitability
            or availability of the data. Every effort is made to keep the
            website up and running smoothly. However, GamestatsDB takes no
            responsibility for, and will not be liable for, the website being
            temporarily unavailable due to technical issues beyond our control.
          </p>
        </div>
      </article>
    </Layout>
  );
}
