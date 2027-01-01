import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { ReactNode, Suspense } from "react";
import {
  AchievementsSection,
  AmbientGlow,
  DeckSection,
  DetailsSection,
  DlcSection,
  gameDescription,
  GameHero,
  gamePageTitle,
  GameSummary,
  getCurrentPlayers,
  getGameStoreItem,
  getTagNames,
  KeyStats,
  KeyStatsSkeleton,
  MediaSection,
  MobilePurchaseBar,
  nameTags,
  NewsSection,
  parseAppId,
  RequirementsSection,
  ReviewsSection,
  SectionNav,
  type SectionNavItem,
  ScrollReset,
  SectionSkeleton,
  SimilarGamesSection,
  StickySteamLink,
  storeAssetUrl,
  videoGameJsonLd,
} from "@/components/game-details";
import { Breadcrumbs } from "@/components/breadcrumbs/Breadcrumbs";
import { cn } from "@/lib/utils";
import { JsonLd, pageMetadata } from "@/shared/seo";
import { gameDetailsPath, gameSlug } from "@/shared/utils";

// Game pages are built on first visit, then served from cache for a day.
// Links to them set prefetch={false}: Next prefetches cached pages in full,
// so one visit to a chart would build every game on it.
export const dynamic = "force-static";
export const revalidate = 86400;

/** Without this, even when empty, Next renders the page on every request. */
export function generateStaticParams() {
  return [];
}

interface GamePageProps {
  /** `slug` is the optional name part: /game/730/counter-strike-2. */
  params: Promise<{ appid: string; slug?: string[] }>;
}

/**
 * Loads the game and sends any URL with a missing or outdated name slug
 * (/game/730, /game/730/old-name) to the canonical one with a 308.
 */
async function loadGame(params: GamePageProps["params"]) {
  const { appid: rawAppId, slug } = await params;
  const appid = parseAppId(rawAppId);
  if (!appid) notFound();
  const item = await getGameStoreItem(appid);
  if (!item) notFound();

  if ((slug ?? []).join("/") !== gameSlug(item.name)) {
    permanentRedirect(gameDetailsPath(appid, item.name));
  }
  return item;
}

export async function generateMetadata({
  params,
}: GamePageProps): Promise<Metadata> {
  const appid = parseAppId((await params).appid);
  const item = appid ? await getGameStoreItem(appid) : undefined;
  if (!item) return { title: "Game not found", robots: { index: false } };

  const players = await getCurrentPlayers(item.id);
  const image = storeAssetUrl(item.assets, "header");
  return pageMetadata({
    ...gamePageTitle(item.name),
    description: gameDescription(item, players),
    path: gameDetailsPath(item.id, item.name),
    image: image
      ? { url: image, width: 460, height: 215, alt: `${item.name} header art` }
      : undefined,
  });
}

/**
 * A scrollspy target. Rendered outside Suspense so the sticky tabs can
 * observe it before its data streams in. Clears the header + tabs on jump.
 */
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

export default async function GamePage({ params }: GamePageProps) {
  const item = await loadGame(params);
  const appid = item.id;
  const tags = nameTags(item, await getTagNames(), 15);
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
        <Suspense fallback={<KeyStatsSkeleton />}>
          <KeyStats item={item} />
        </Suspense>
        <MobilePurchaseBar item={item} />
        <Suspense fallback={null}>
          <GameSummary item={item} />
        </Suspense>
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
          <Suspense fallback={<SectionSkeleton title="About" rows={6} />}>
            <DetailsSection item={item} tags={tags} />
          </Suspense>
        </Anchor>

        <Anchor id="reviews" label="Reviews">
          <Suspense fallback={<SectionSkeleton title="Reviews" rows={6} />}>
            <ReviewsSection item={item} />
          </Suspense>
        </Anchor>

        <Anchor id="achievements" label="Achievements">
          <Suspense
            fallback={<SectionSkeleton title="Achievements" rows={6} />}
          >
            <AchievementsSection appid={appid} />
          </Suspense>
        </Anchor>

        <Anchor
          id="performance"
          label="Performance and specs"
          className="grid gap-5 sm:gap-6 lg:grid-cols-3"
        >
          <Suspense fallback={<SectionSkeleton title="Steam Deck" rows={4} />}>
            <DeckSection appid={appid} />
          </Suspense>
          <div className="min-w-0 lg:col-span-2">
            <RequirementsSection item={item} />
          </div>
        </Anchor>

        {hasDlc && (
          <Anchor id="dlc" label="DLC">
            <Suspense fallback={<SectionSkeleton title="DLC" rows={2} />}>
              <DlcSection item={item} />
            </Suspense>
          </Anchor>
        )}

        <Anchor id="news" label="News and updates">
          <Suspense
            fallback={<SectionSkeleton title="News & updates" rows={3} />}
          >
            <NewsSection appid={appid} />
          </Suspense>
        </Anchor>

        <Anchor id="similar" label="Similar games">
          <Suspense
            fallback={<SectionSkeleton title="More like this" rows={2} />}
          >
            <SimilarGamesSection appid={appid} />
          </Suspense>
        </Anchor>
      </div>
    </article>
  );
}
