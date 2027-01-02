import {
  gamePageUrls,
  steamUrls,
} from "../components/game-details/steam-urls";
import type {
  GetItemsResponse,
  MoreLikeThisResponse,
} from "../components/game-details/types";
import { parseAppId } from "../components/game-details/utils";

/**
 * The only code that runs per request; every page is a static file served
 * without it (see wrangler.jsonc). Static files are free and unlimited, while
 * this has a free allowance of 100,000 requests a day and 10 ms of CPU each.
 * So it passes Steam's JSON through as text and parses as little as possible.
 *
 *   /api/players/:appid  live player count
 *   /api/search?q=       search box
 *   /api/game/:appid     everything for a game that has no static page
 *
 * A cron trigger also rebuilds the site so charts and game pages stay fresh.
 */

interface Env {
  /** Secret: Workers Builds deploy hook. Anyone who has it can start builds. */
  DEPLOY_HOOK_URL?: string;
}

interface Context {
  // eslint-disable-next-line no-unused-vars -- a type, not a function
  waitUntil(promise: Promise<unknown>): void;
}

const TIMEOUT_MS = 8_000;
const FIVE_MINUTES = 300;
const ONE_HOUR = 3600;
const MAX_SEARCH_LENGTH = 100;

interface Answer {
  url: string;
  status: number;
  /** Raw JSON text, or undefined when Steam had nothing or didn't answer. */
  text?: string;
}

async function askSteam(url: string): Promise<Answer> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!res.ok) return { url, status: res.status };
    // Steam sometimes answers 200 with an HTML error page.
    if (!res.headers.get("content-type")?.includes("json")) {
      return { url, status: 502 };
    }
    return { url, status: res.status, text: await res.text() };
  } catch {
    return { url, status: 504 };
  }
}

function json(body: string, maxAge: number): Response {
  return new Response(body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": `public, max-age=${maxAge}`,
    },
  });
}

function failure(status: number, error: string): Response {
  return Response.json(
    { error },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

async function players(appid: number): Promise<Response> {
  const { status, text } = await askSteam(steamUrls.players(appid));
  // 404: Steam has no count for this app, which is normal for DLC and tools.
  if (status === 404) return json('{"players":null}', FIVE_MINUTES);
  if (!text) return failure(502, "Failed to fetch from Steam API");
  const count = JSON.parse(text).response?.player_count ?? null;
  return json(JSON.stringify({ players: count }), FIVE_MINUTES);
}

async function search(term: string): Promise<Response> {
  const { text } = await askSteam(steamUrls.search(term));
  if (!text) return failure(502, "Failed to fetch from Steam API");
  return json(text, ONE_HOUR);
}

/** All of a game page's Steam answers as `[[url, status, body], …]`. */
async function game(appid: number): Promise<Response> {
  const answers = await Promise.all(gamePageUrls(appid).map(askSteam));
  const [item, similar] = answers;
  if (!item.text) return failure(502, "Failed to fetch from Steam API");

  // Cards for DLC and similar games need the ids from the first answers.
  const dlc = (
    (JSON.parse(item.text) as GetItemsResponse).response.store_items?.[0]
      ?.extra_details?.dlc_for_purchase?.dlc ?? []
  ).map((entry) => entry.appid);
  const alike = similar.text
    ? ((JSON.parse(similar.text) as MoreLikeThisResponse).response.ids ?? [])
        .map((id) => id.appid)
    : [];
  const cards = await Promise.all(
    [dlc, alike]
      .filter((ids) => ids.length)
      .map((ids) => askSteam(steamUrls.storeCards(ids))),
  );

  const complete = [...answers, ...cards];
  const body = complete
    .map(
      ({ url, status, text }) =>
        `[${JSON.stringify(url)},${status},${text ?? "null"}]`,
    )
    .join(",");
  const gaps = complete.some(({ status }) => status >= 429);
  return json(`[${body}]`, gaps ? FIVE_MINUTES : ONE_HOUR);
}

const BY_APP_ID = new Map([
  ["players", players],
  ["game", game],
]);

/** Builds the response and the cache key for a request; neither if unknown. */
function route(url: URL): { key: string; respond: () => Promise<Response> } | Response {
  const [, , endpoint, id, extra] = url.pathname.split("/");

  if (endpoint === "search" && id === undefined) {
    const term = (url.searchParams.get("q") ?? "").trim().toLowerCase();
    if (!term) return failure(400, "Query parameter is required");
    if (term.length > MAX_SEARCH_LENGTH) return failure(400, "Query is too long");
    return {
      key: `/api/search?q=${encodeURIComponent(term)}`,
      respond: () => search(term),
    };
  }

  const load = BY_APP_ID.get(endpoint);
  if (!load || id === undefined || extra !== undefined) {
    return failure(404, "Not found");
  }
  const appid = parseAppId(id);
  if (!appid) return failure(400, "Invalid app id");
  return { key: `/api/${endpoint}/${appid}`, respond: () => load(appid) };
}

const worker = {
  async fetch(request: Request, _env: Env, ctx: Context): Promise<Response> {
    if (request.method !== "GET") return failure(405, "Method not allowed");

    const url = new URL(request.url);
    const match = route(url);
    if (match instanceof Response) return match;

    // Shared by all visitors near the same Cloudflare location.
    const cache = (caches as unknown as { default: Cache }).default;
    const key = new URL(match.key, url.origin).href;
    const cached = await cache.match(key);
    if (cached) return cached;

    const response = await match.respond();
    if (response.ok) ctx.waitUntil(cache.put(key, response.clone()));
    return response;
  },

  async scheduled(_event: unknown, env: Env): Promise<void> {
    if (!env.DEPLOY_HOOK_URL) {
      throw new Error("DEPLOY_HOOK_URL is not set: the site can't be rebuilt");
    }
    const res = await fetch(env.DEPLOY_HOOK_URL, { method: "POST" });
    if (!res.ok) throw new Error(`Deploy hook answered HTTP ${res.status}`);
  },
};

export default worker;
