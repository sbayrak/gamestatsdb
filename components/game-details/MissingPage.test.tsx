import { render, screen } from "@testing-library/react";
import { appIdFromPath, MissingPage } from "./MissingPage";

describe("appIdFromPath", () => {
  it.each([
    ["/game/730", 730],
    ["/game/730/", 730],
    ["/game/730/counter-strike-2", 730],
    ["/game/abc", undefined],
    ["/game/730/a/b", undefined],
    ["/games/730", undefined],
    ["/", undefined],
  ])("%s -> %s", (path, appid) => {
    expect(appIdFromPath(path)).toBe(appid);
  });
});

it("says so when the address isn't a game", async () => {
  render(<MissingPage />);
  expect(await screen.findByText("Page not found")).toBeInTheDocument();
});
