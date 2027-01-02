import { ReactNode } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs/Breadcrumbs";
import { cn } from "@/lib/utils";
import { JsonLd } from "@/shared/seo";
import { gameDetailsPath } from "@/shared/utils";
import type { GamePageData } from "./api";
import { AchievementsSection } from "./sections/AchievementsSection";
import { DeckSection } from "./sections/DeckSection";
import { DetailsSection } from "./sections/DetailsSection";
import { DlcSection, SimilarGamesSection } from "./sections/GameCardList";
import {
  AmbientGlow,
  GameHero,
  MobilePurchaseBar,
  StickySteamLink,
} from "./sections/GameHero";
import { KeyStats } from "./sections/KeyStats";
import { MediaSection } from "./sections/MediaSection";
import { NewsSection } from "./sections/NewsSection";
import { RequirementsSection } from "./sections/RequirementsSection";
import { ReviewsSection } from "./sections/ReviewsSection";
import { ScrollReset } from "./sections/ScrollReset";
import { SectionNav, type SectionNavItem } from "./sections/SectionNav";
import { GameSummary, videoGameJsonLd } from "./seo";
import { nameTags } from "./utils";

/** A scrollspy target. Clears the header and sticky tabs on jump. */
function Anchor({
  id,
  label,
  className,
  children,
}: {
  id: string;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      id={id}
      tabIndex={-1}
      aria-label={label}
      role="region"
      className={cn("scroll-mt-32 focus:outline-none", className)}
    >
      {children}
    </div>
  );
}

/** A full game page. Used by the static pages and by UnlistedGame. */
export function GameArticle({ data }: { data: GamePageData }) {
  const { item, players, chart } = data;
  const appid = item.id;
  const tags = nameTags(item, data.tagNames, 15);
  const hasDlc = !!item.extra_details?.dlc_for_purchase?.dlc?.length;
  const path = gameDetailsPath(appid, item.name);

  const nav: SectionNavItem[] = [
    { id: "overview", label: "Overview" },
    { id: "reviews", label: "Reviews" },
    { id: "achievements", label: "Achievements" },
    { id: "performance", label: "Performance & specs" },
    ...(hasDlc ? [{ id: "dlc", label: "DLC" }] : []),
    { id: "news", label: "News" },
    { id: "similar", label: "Similar games" },
  ];

  return (
    <article className="relative isolate flex w-full flex-col overflow-x-clip pb-20">
      <ScrollReset key={appid} />
      <JsonLd data={videoGameJsonLd(item, tags, path)} />
      <AmbientGlow item={item} />
      <GameHero
        item={item}
        tags={tags}
        breadcrumb={
          <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: item.name }]} />
        }
      />

      <div className="relative z-10 mx-auto -mt-12 flex w-full max-w-7xl flex-col gap-4 px-4 sm:-mt-14 sm:px-6">
        <KeyStats item={item} players={players} chart={chart} />
        <MobilePurchaseBar item={item} />
        <GameSummary
          item={item}
          players={players}
          chart={chart}
          loadedAt={data.loadedAt}
        />
      </div>

      {/* Direct child of <article> so it can stick for the whole page. */}
      <SectionNav
        items={nav}
        action={<StickySteamLink appid={appid} />}
        className="mt-6"
      />

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 pt-6 sm:gap-6 sm:px-6">
        <Anchor
          id="overview"
          label="Overview"
          className="grid gap-5 sm:gap-6 lg:grid-cols-3"
        >
          <div className="min-w-0 lg:col-span-2">
            <MediaSection item={item} />
          </div>
          <DetailsSection
            item={item}
            tags={tags}
            categoryNames={data.categoryNames}
          />
        </Anchor>

        <Anchor id="reviews" label="Reviews">
          <ReviewsSection
            item={item}
            histogram={data.histogram}
            reviews={data.reviews}
          />
        </Anchor>

        <Anchor id="achievements" label="Achievements">
          <AchievementsSection appid={appid} achievements={data.achievements} />
        </Anchor>

        <Anchor
          id="performance"
          label="Performance and specs"
          className="grid gap-5 sm:gap-6 lg:grid-cols-3"
        >
          <DeckSection report={data.deckReport} frameRates={data.frameRates} />
          <div className="min-w-0 lg:col-span-2">
            <RequirementsSection item={item} />
          </div>
        </Anchor>

        {hasDlc && (
          <Anchor id="dlc" label="DLC">
            <DlcSection item={item} cards={data.dlcCards} />
          </Anchor>
        )}

        <Anchor id="news" label="News and updates">
          <NewsSection news={data.news} />
        </Anchor>

        <Anchor id="similar" label="Similar games">
          <SimilarGamesSection games={data.similar} />
        </Anchor>
      </div>
    </article>
  );
}
