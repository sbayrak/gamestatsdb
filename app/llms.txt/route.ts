import { absoluteUrl, SITE_NAME } from "@/shared/constants/site";

// Plain-text site overview for AI assistants (https://llmstxt.org).
// Google doesn't use it; ChatGPT, Claude and Perplexity tooling may.
export const dynamic = "force-static";

export function GET() {
  const body = `# ${SITE_NAME}

> ${SITE_NAME} shows live statistics for games on Steam: current player counts, Steam's most played and top-selling games, popular games on sale, user review scores, achievements with global unlock rates, Steam Deck compatibility and system requirements. All data comes from Steam's public APIs; charts and game pages refresh every 3 hours, and the player count shown on a game page every few minutes. ${SITE_NAME} is independent and not affiliated with Valve.

## Charts

- [Most played Steam games today](${absoluteUrl("/most-played")}): Steam's top 100 most played games of the day, with each game's daily peak players and last week's rank
- [Steam top sellers this week](${absoluteUrl("/top-sellers")}): the 100 best-selling games by revenue, with rank changes and weeks on the chart
- [Best Steam deals today](${absoluteUrl("/deals")}): discounted games among Steam's top sellers and featured specials, with sale and original prices

## Game pages

Games in the charts above have a page at ${absoluteUrl("/game/{appid}/{name-slug}")}, for example [Counter-Strike 2](${absoluteUrl("/game/730/counter-strike-2")}). Each page shows the live player count, today's concurrent-player rank and peak, review score and review history, Metacritic score, achievements, Steam Deck status, frame-rate reports, system requirements, DLC, news and similar games. A link to /game/{appid} without the slug redirects to the full URL. Other Steam games load in the browser only, so they need JavaScript.

## About the data

- [Data source](${absoluteUrl("/data-source")}): which Steam source each number comes from and how often it refreshes
- [About](${absoluteUrl("/about")})
- [Disclaimer](${absoluteUrl("/disclaimer")})
- Prices are from the German (EUR) Steam storefront.
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
