"use client";

import { useQuery } from "@tanstack/react-query";
import { formatNumber } from "../utils";

const FIVE_MINUTES = 5 * 60 * 1000;

/**
 * Current player count. The page around it is rebuilt every few hours, so
 * this shows the count it was built with, then swaps in a live one.
 */
export function LivePlayers({
  appid,
  initial,
}: {
  appid: number;
  initial?: number;
}) {
  const { data } = useQuery({
    queryKey: ["players", appid],
    queryFn: async (): Promise<number | null> => {
      const res = await fetch(`/api/players/${appid}`);
      if (!res.ok) throw new Error("Failed to fetch player count");
      return (await res.json()).players;
    },
    staleTime: FIVE_MINUTES,
    retry: false,
  });

  const players = data ?? initial;
  return <>{players === undefined ? "–" : formatNumber(players)}</>;
}
