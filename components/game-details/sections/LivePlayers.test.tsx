import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { LivePlayers } from "./LivePlayers";

function renderPlayers(response: { ok: boolean; players?: number }) {
  const fetchMock = jest.fn().mockResolvedValue({
    ok: response.ok,
    json: async () => ({ players: response.players }),
  });
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  render(
    <QueryClientProvider client={new QueryClient()}>
      <LivePlayers appid={730} initial={1000} />
    </QueryClientProvider>,
  );
  return fetchMock;
}

describe("LivePlayers", () => {
  const originalFetch = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("shows the built-in count, then the live one", async () => {
    const fetchMock = renderPlayers({ ok: true, players: 2500 });
    expect(screen.getByText("1,000")).toBeInTheDocument();
    expect(await screen.findByText("2,500")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith("/api/players/730");
  });

  it("keeps the built-in count when the live request fails", async () => {
    const fetchMock = renderPlayers({ ok: false });
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(screen.getByText("1,000")).toBeInTheDocument();
  });
});
