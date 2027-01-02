import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  GameArticle,
  gameDescription,
  gamePageTitle,
  getCurrentPlayers,
  getGameStoreItem,
  getPopularGames,
  loadGamePage,
  parseAppId,
  storeAssetUrl,
} from "@/components/game-details";
import { pageMetadata } from "@/shared/seo";
import { gameDetailsPath } from "@/shared/utils";

// Built as static files for the games in our charts. Every other game is
// served 404.html, which loads it in the browser (see MissingPage).
export const dynamic = "force-static";

export async function generateStaticParams() {
  const games = await getPopularGames();
  return games.map(({ appid, slug }) => ({
    appid: String(appid),
    slug: slug ? [slug] : [],
  }));
}

interface GamePageProps {
  /** `slug` is the name part: /game/730/counter-strike-2. */
  params: Promise<{ appid: string; slug?: string[] }>;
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

export default async function GamePage({ params }: GamePageProps) {
  const appid = parseAppId((await params).appid);
  const data = appid ? await loadGamePage(appid) : undefined;
  if (!data) notFound();
  return <GameArticle data={data} />;
}
