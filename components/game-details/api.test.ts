import { getCurrentPlayers, getGameStoreItem } from "./api";

const mockRetryPageSoon = jest.fn();
jest.mock("next/cache", () => ({
  unstable_cache: () => () => mockRetryPageSoon(),
}));

function mockSteam(status: number, body: unknown = {}) {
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
    logged = jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    logged.mockRestore();
    globalThis.fetch = originalFetch;
  });

  describe("player counts", () => {
    it("returns the count", async () => {
      mockSteam(200, { response: { result: 1, player_count: 42 } });
      expect(await getCurrentPlayers(730)).toBe(42);
    });

    it("treats a 404 as 'no count', not as a failure", async () => {
      mockSteam(404);
      expect(await getCurrentPlayers(1422450)).toBeNull();
      expect(logged).not.toHaveBeenCalled();
      expect(mockRetryPageSoon).not.toHaveBeenCalled();
    });

    it("reports other errors and rebuilds the page sooner", async () => {
      mockSteam(500);
      expect(await getCurrentPlayers(730)).toBeUndefined();
      expect(logged).toHaveBeenCalled();
      expect(mockRetryPageSoon).toHaveBeenCalled();
    });

    it("never stores the response and gives up on a hanging request", async () => {
      const fetchMock = mockSteam(200, { response: { result: 1, player_count: 1 } });
      await getCurrentPlayers(730);
      const [, init] = fetchMock.mock.calls[0];
      expect(init.cache).toBe("no-store");
      expect(init.signal).toBeInstanceOf(AbortSignal);
    });
  });

  describe("getGameStoreItem", () => {
    it("returns undefined for an app that doesn't exist", async () => {
      mockSteam(200, { response: { store_items: [{ id: 1, success: 15 }] } });
      expect(await getGameStoreItem(1)).toBeUndefined();
    });

    it("throws when Steam fails, so no 'not found' page gets cached", async () => {
      mockSteam(503);
      await expect(getGameStoreItem(730)).rejects.toThrow("unavailable for 730");
    });
  });
});
