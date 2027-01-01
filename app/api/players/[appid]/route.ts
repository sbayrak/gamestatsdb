import { NextResponse } from "next/server";
import { getCurrentPlayers } from "@/components/game-details/api";
import { parseAppId } from "@/components/game-details/utils";

/**
 * Live player count for a game page, which is itself cached for a day.
 * Served from Vercel's CDN for 5 minutes, so visitors share one Steam call.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ appid: string }> },
) {
  const appid = parseAppId((await params).appid);
  if (!appid) {
    return NextResponse.json({ error: "Invalid app id" }, { status: 400 });
  }

  const players = await getCurrentPlayers(appid);
  if (players === undefined) {
    return NextResponse.json(
      { error: "Failed to fetch from Steam API" },
      { status: 502 },
    );
  }

  return NextResponse.json(
    { players },
    { headers: { "Cache-Control": "public, max-age=0, s-maxage=300" } },
  );
}
