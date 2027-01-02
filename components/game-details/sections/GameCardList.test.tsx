import { render, screen } from "@testing-library/react";
import { StoreItem } from "../types";
import { DlcSection } from "./GameCardList";

describe("DlcSection", () => {
  it("renders nothing for a DLC pack that has no dlc list", () => {
    const pack = {
      id: 2790750,
      name: "Tracer Pack",
      extra_details: { dlc_for_purchase: { formatted_total_price: "19,99€" } },
    } as StoreItem;
    const { container } = render(<DlcSection item={pack} cards={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("links DLC without letting crawlers follow", () => {
    const game = {
      id: 10,
      name: "Game",
      extra_details: { dlc_for_purchase: { dlc: [{ appid: 20 }], dlc_count: 1 } },
    } as StoreItem;
    render(
      <DlcSection item={game} cards={[{ id: 20, name: "Extra Map" } as StoreItem]} />,
    );

    const link = screen.getByRole("link", { name: /Extra Map/ });
    expect(link).toHaveAttribute("href", "/game/20/extra-map");
    expect(link).toHaveAttribute("rel", "nofollow");
  });
});
