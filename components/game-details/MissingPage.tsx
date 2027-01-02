"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Message } from "@/components/layout/Message";
import { parseAppId } from "./utils";

// Its charts and gallery are only worth downloading for actual games.
const UnlistedGame = dynamic(
  () => import("./UnlistedGame").then((module) => module.UnlistedGame),
  { ssr: false },
);

/** App id from a game address: /game/730 or /game/730/counter-strike-2. */
export function appIdFromPath(pathname: string): number | undefined {
  const match = /^\/game\/([^/]+)(\/[^/]*)?\/?$/.exec(pathname);
  return match ? parseAppId(match[1]) : undefined;
}

/**
 * What the host serves for any address without a file (404.html). Most are
 * games outside our charts, so look at the address before giving up. That
 * can only happen in the browser: the file is the same for every address.
 */
export function MissingPage() {
  const [appid, setAppid] = useState<number | null>();
  useEffect(() => {
    setAppid(appIdFromPath(window.location.pathname) ?? null);
  }, []);

  if (appid) return <UnlistedGame appid={appid} />;
  if (appid === undefined) return <div className="min-h-screen" />;
  return (
    <Message title="Page not found">
      There is nothing at this address. It may have moved, or the link may be
      wrong.
    </Message>
  );
}
