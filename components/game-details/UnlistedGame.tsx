"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Message } from "@/components/layout/Message";
import { SITE_NAME } from "@/shared/constants/site";
import { gameDetailsPath } from "@/shared/utils";
import { loadFromWorker, loadGamePage } from "./api";
import { GameArticle } from "./GameArticle";
import { KeyStatsSkeleton } from "./sections/KeyStats";
import { SectionSkeleton } from "./sections/Section";
import { gamePageTitle } from "./seo";

function LoadingGame() {
  return (
    <div
      role="status"
      aria-label="Loading game"
      className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 pt-10 pb-20 sm:px-6"
    >
      <div className="h-48 animate-pulse rounded-xl bg-muted" aria-hidden="true" />
      <KeyStatsSkeleton />
      <SectionSkeleton title="Media" rows={6} />
    </div>
  );
}

/**
 * A game without a static page (anything outside our charts), loaded in the
 * browser. The page looks the same as a static one.
 */
export function UnlistedGame({ appid }: { appid: number }) {
  const { data, isPending, isError } = useQuery({
    queryKey: ["game", appid],
    queryFn: async () => {
      await loadFromWorker(appid);
      return (await loadGamePage(appid)) ?? null;
    },
    staleTime: Infinity,
    retry: 1,
  });

  const name = data?.item.name;
  useEffect(() => {
    if (!name) return;
    const { title, absoluteTitle } = gamePageTitle(name);
    document.title = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
    // Shared links should carry the full address. Next's router keeps its
    // own state in history.state, so leave that alone.
    const path = gameDetailsPath(appid, name);
    if (location.pathname !== path) {
      history.replaceState(history.state, "", path + location.hash);
    }
  }, [appid, name]);

  if (isPending) return <LoadingGame />;
  if (isError) {
    return (
      <Message title="Couldn't load this game">
        Steam didn&apos;t respond. Please try again in a moment.
      </Message>
    );
  }
  if (!data) {
    return (
      <Message title="Game not found">
        Steam doesn&apos;t have a public store page for this app id. It may be
        unreleased, delisted, or not a game.
      </Message>
    );
  }
  return <GameArticle data={data} />;
}
