"use client";

import { useEffect } from "react";

// Back/forward should keep the position the browser restores, so remember
// whether the navigation that mounted the page came from history.
let fromHistory = false;
if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => {
    fromHistory = true;
  });
}

/**
 * Starts each game page at the top. Next.js usually does this on its own,
 * but it can skip it when the new page's first element already looks
 * visible, which strands you at the bottom after a "More like this" click.
 * Mount it with `key={appid}` so it runs once per game.
 */
export function ScrollReset() {
  useEffect(() => {
    if (fromHistory) {
      fromHistory = false;
      return;
    }
    if (location.hash) return; // a deep link to a section wins
    // "instant" bypasses the page-wide smooth scrolling.
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);

  return null;
}
