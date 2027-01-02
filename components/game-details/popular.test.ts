import { getSpecialsData } from "@/components/overview/top-sellers/api";
import { getTrendingGames } from "@/components/overview/trending/api";
import { getConcurrentChart, getStoreListItems, getWeeklyTopSellers } from "./api";
import { getPopularGames } from "./popular";

jest.mock("./api");
jest.mock("@/components/overview/trending/api");
jest.mock("@/components/overview/top-sellers/api");

it("lists each charted game once, without demos", async () => {
  jest.mocked(getTrendingGames).mockResolvedValue([{ appid: 1 }] as never);
  jest.mocked(getWeeklyTopSellers).mockResolvedValue([{ appid: 1 }, { appid: 2 }] as never);
  jest.mocked(getSpecialsData).mockResolvedValue(undefined);
  jest.mocked(getConcurrentChart).mockResolvedValue([{ appid: 3 }] as never);
  jest.mocked(getStoreListItems).mockResolvedValue([
    { id: 1, name: "First Game™", type: 0 },
    { id: 2, name: "Some Demo", type: 1 },
    { id: 3, name: "原神", type: 0 },
  ] as never);

  expect(await getPopularGames()).toEqual([
    { appid: 1, name: "First Game™", slug: "first-game" },
    { appid: 3, name: "原神", slug: "" },
  ]);
  expect(getStoreListItems).toHaveBeenCalledWith([1, 2, 3]);
});
