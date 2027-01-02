import {
  forgetSteamAnswers,
  getCurrentPlayers,
  getGameStoreItem,
  loadFromWorker,
  loadGamePage,
} from "./api";
import { steamUrls } from "./steam-urls";

function mockFetch(status: number, body: unknown = {}) {
  const fetchMock = jest.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  });
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

describe("game details api", () => {
  const originalFetch = globalThis.fetch;
  let logged: jest.SpyInstance;

  beforeEach(() => {
    forgetSteamAnswers();
    logged = jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    logged.mockRestore();
    globalThis.fetch = originalFetch;
  });

  describe("player counts", () => {
    it("returns the count and asks Steam once", async () => {
      const fetchMock = mockFetch(200, { response: { result: 1, player_count: 42 } });
      expect(await getCurrentPlayers(730)).toBe(42);
      expect(await getCurrentPlayers(730)).toBe(42);
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("treats a 404 as 'no count', not as a failure", async () => {
      const fetchMock = mockFetch(404);
      expect(await getCurrentPlayers(1422450)).toBeNull();
      expect(logged).not.toHaveBeenCalled();
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("retries other errors, then reports them", async () => {
      const fetchMock = mockFetch(500);
      expect(await getCurrentPlayers(730)).toBeUndefined();
      expect(fetchMock).toHaveBeenCalledTimes(3);
      expect(logged).toHaveBeenCalledTimes(1);
    });
  });

  describe("getGameStoreItem", () => {
    it("returns undefined for an app that doesn't exist", async () => {
      mockFetch(200, { response: { store_items: [{ id: 1, success: 15 }] } });
      expect(await getGameStoreItem(1)).toBeUndefined();
    });

    it("throws when Steam fails, which stops the build", async () => {
      mockFetch(503);
      await expect(getGameStoreItem(730)).rejects.toThrow("unavailable for 730");
    });
  });

  it("builds a page from the Worker's single answer", async () => {
    const item = { id: 10, name: "Game", success: 1 };
    mockFetch(200, [
      [steamUrls.storeItem(10), 200, { response: { store_items: [item] } }],
      [steamUrls.players(10), 404, null],
    ]);
    await loadFromWorker(10);

    const rest = mockFetch(500);
    const page = await loadGamePage(10);
    expect(page?.item.name).toBe("Game");
    expect(page?.players).toBeNull();
    expect(page?.similar).toEqual([]);
    const asked = rest.mock.calls.map(([url]) => url);
    expect(asked).not.toContain(steamUrls.storeItem(10));
    expect(asked).not.toContain(steamUrls.players(10));
  });
});
