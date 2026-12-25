import {
  formatPlaytime,
  humanizeDeckToken,
  nameTags,
  parseAppId,
  plainText,
  rollupPositivePercent,
  storeAssetUrl,
  STORE_ASSET_CDN,
} from "./utils";
import { StoreItem } from "./types";

describe("parseAppId", () => {
  it("accepts positive numeric ids", () => {
    expect(parseAppId("1245620")).toBe(1245620);
  });

  it.each(["", "0", "abc", "12ab", "-5", "1.5", "12345678901"])(
    "rejects %p",
    (value) => {
      expect(parseAppId(value)).toBeUndefined();
    },
  );
});

describe("storeAssetUrl", () => {
  const assets = {
    asset_url_format: "steam/apps/10/${FILENAME}?t=1",
    header: "header.jpg",
  };

  it("fills the filename into the asset format", () => {
    expect(storeAssetUrl(assets, "header")).toBe(
      `${STORE_ASSET_CDN}steam/apps/10/header.jpg?t=1`,
    );
  });

  it("returns undefined for a missing asset", () => {
    expect(storeAssetUrl(assets, "library_hero")).toBeUndefined();
    expect(storeAssetUrl(undefined, "header")).toBeUndefined();
  });
});

describe("humanizeDeckToken", () => {
  it("turns a loc token into a sentence", () => {
    expect(
      humanizeDeckToken("#SteamDeckVerified_TestResult_InterfaceTextIsLegible"),
    ).toBe("Interface text is legible");
  });
});

describe("nameTags", () => {
  it("names, sorts by weight and drops unknown tags", () => {
    const item = {
      tags: [
        { tagid: 1, weight: 10 },
        { tagid: 2, weight: 50 },
        { tagid: 3, weight: 30 },
      ],
    } as StoreItem;
    const names = new Map([
      [1, "RPG"],
      [2, "Souls-like"],
    ]);

    expect(nameTags(item, names)).toEqual([
      { tagid: 2, weight: 50, name: "Souls-like" },
      { tagid: 1, weight: 10, name: "RPG" },
    ]);
  });
});

describe("rollupPositivePercent", () => {
  it("rounds the positive share", () => {
    expect(
      rollupPositivePercent({ date: 0, recommendations_up: 2, recommendations_down: 1 }),
    ).toBe(67);
  });

  it("is undefined for an empty bucket", () => {
    expect(
      rollupPositivePercent({ date: 0, recommendations_up: 0, recommendations_down: 0 }),
    ).toBeUndefined();
  });
});

describe("formatPlaytime", () => {
  it("shows minutes under an hour and hours otherwise", () => {
    expect(formatPlaytime(45)).toBe("45 min");
    expect(formatPlaytime(62623)).toBe("1,044 h");
  });
});

describe("plainText", () => {
  it("strips bbcode and html and truncates", () => {
    expect(plainText("[b]Patch[/b] <i>notes</i>  here", 100)).toBe(
      "Patch notes here",
    );
    expect(plainText("abcdefghij", 5)).toBe("abcde…");
  });

  it("drops Steam image placeholders, bare links and backslashes", () => {
    expect(
      plainText(
        "Update\\Fixed{STEAM_CLAN_LOC_IMAGE}/3381077/a.jpg The finals https://clan.fastly.steamstatic.com/x.png are set",
      ),
    ).toBe("Update Fixed The finals are set");
  });
});
