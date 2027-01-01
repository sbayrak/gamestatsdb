import { render, screen } from "@testing-library/react";
import { getStoreCards } from "../api";
import { StoreItem } from "../types";
import { DlcSection } from "./GameCardList";

jest.mock("../api", () => ({ getStoreCards: jest.fn(), getSimilarGames: jest.fn() }));

describe("DlcSection", () => {
  it("renders nothing for a DLC pack that has no dlc list", async () => {
    const pack = {
      id: 2790750,
      name: "Tracer Pack",
      extra_details: { dlc_for_purchase: { formatted_total_price: "19,99€" } },
    } as StoreItem;
    expect(await DlcSection({ item: pack })).toBeNull();
  });

  it("links DLC without letting crawlers follow", async () => {
    (getStoreCards as jest.Mock).mockResolvedValue([{ id: 20, name: "Extra Map" }]);
    const game = {
      id: 10,
      name: "Game",
      extra_details: { dlc_for_purchase: { dlc: [{ appid: 20 }], dlc_count: 1 } },
    } as StoreItem;
    render(await DlcSection({ item: game }));

    const link = screen.getByRole("link", { name: /Extra Map/ });
    expect(link).toHaveAttribute("href", "/game/20/extra-map");
    expect(link).toHaveAttribute("rel", "nofollow");
  });
});
