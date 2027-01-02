/** @jest-environment node */
import { steamUrls } from "../components/game-details/steam-urls";
import worker from "./index";

const ORIGIN = "https://www.gamestatsdb.com";
const env = { DEPLOY_HOOK_URL: "https://hooks.example/build" };

/** Steam replies by URL; anything else is a 404. */
function mockSteam(replies: Record<string, unknown>) {
  const fetchMock = jest.fn(async (url: string) =>
    url in replies
      ? Response.json(replies[url])
      : new Response("not found", { status: 404 }),
  );
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

function get(path: string) {
  const waitUntil = (promise: Promise<unknown>) => void promise;
  return worker.fetch(new Request(ORIGIN + path), env, { waitUntil });
}

describe("worker", () => {
  const originalFetch = globalThis.fetch;
  let stored: Map<string, Response>;

  beforeEach(() => {
    stored = new Map();
    Object.assign(globalThis, {
      caches: {
        default: {
          match: async (key: string) => stored.get(key)?.clone(),
          put: async (key: string, response: Response) => void stored.set(key, response),
        },
      },
    });
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("returns the live player count and shares it between visitors", async () => {
    const steam = mockSteam({
      [steamUrls.players(730)]: { response: { result: 1, player_count: 5 } },
    });
    expect(await (await get("/api/players/730")).json()).toEqual({ players: 5 });
    expect(await (await get("/api/players/730")).json()).toEqual({ players: 5 });
    expect(steam).toHaveBeenCalledTimes(1);
  });

  it("returns null for apps without a player count", async () => {
    mockSteam({});
    expect(await (await get("/api/players/1422450")).json()).toEqual({ players: null });
  });

  it("passes search results through, one entry per spelling", async () => {
    const steam = mockSteam({ [steamUrls.search("dota 2")]: { items: [{ id: 570 }] } });
    expect(await (await get("/api/search?q=Dota%202")).json()).toEqual({
      items: [{ id: 570 }],
    });
    await get("/api/search?q=dota+2");
    expect(steam).toHaveBeenCalledTimes(1);
  });

  it("bundles a game with cards for its DLC and similar games", async () => {
    const item = {
      response: {
        store_items: [
          { id: 10, extra_details: { dlc_for_purchase: { dlc: [{ appid: 11 }] } } },
        ],
      },
    };
    const cards = { response: { store_items: [{ id: 11 }] } };
    mockSteam({
      [steamUrls.storeItem(10)]: item,
      [steamUrls.similarGames(10)]: { response: { ids: [{ appid: 20 }] } },
      [steamUrls.storeCards([11])]: cards,
      [steamUrls.storeCards([20])]: cards,
    });
    const answers = await (await get("/api/game/10")).json();
    expect(answers).toContainEqual([steamUrls.storeItem(10), 200, item]);
    expect(answers).toContainEqual([steamUrls.storeCards([11]), 200, cards]);
    expect(answers).toContainEqual([steamUrls.storeCards([20]), 200, cards]);
    expect(answers).toContainEqual([steamUrls.players(10), 404, null]);
  });

  it("doesn't store failures", async () => {
    mockSteam({});
    expect((await get("/api/game/10")).status).toBe(502);
    expect(stored.size).toBe(0);
  });

  it.each([
    ["/api/players/abc", 400],
    ["/api/players", 404],
    ["/api/game/10/extra", 404],
    ["/api/search", 400],
    [`/api/search?q=${"a".repeat(101)}`, 400],
    ["/api/constructor/10", 404],
    ["/api/nope", 404],
  ])("%s -> %s without asking Steam", async (path, status) => {
    const steam = mockSteam({});
    expect((await get(path)).status).toBe(status);
    expect(steam).not.toHaveBeenCalled();
  });

  it("starts a rebuild on schedule, and fails loudly when it can't", async () => {
    const hook = jest.fn().mockResolvedValue(new Response("{}"));
    globalThis.fetch = hook as unknown as typeof fetch;
    await worker.scheduled({}, env);
    expect(hook).toHaveBeenCalledWith(env.DEPLOY_HOOK_URL, { method: "POST" });
    await expect(worker.scheduled({}, {})).rejects.toThrow("DEPLOY_HOOK_URL");
  });
});
