import Image from "next/image";
import { Panel, PanelTitle } from "@/components/ui/panel";
import { getTopSellersData } from "./api";
import Discount from "./components/Discount/Discount";
import Price from "./components/Price/Price";

const FALLBACK_IMAGE = "/no-image.svg";
const TOP_SELLERS_URL = "https://store.steampowered.com/search/?filter=topsellers";
const storeUrl = (id: number) => `https://store.steampowered.com/app/${id}`;

export default async function TopSellers() {
  const topSellers = await getTopSellersData();

  return (
    <Panel id="top-sellers">
      <table className="w-full table-fixed border-collapse text-[0.9375rem]">
        <colgroup>
          <col className="w-[72px] sm:w-[118px]" />
          <col />
          <col className="w-[4.25rem]" />
          <col className="w-[5.5rem]" />
        </colgroup>
        <thead>
          <tr className="align-bottom">
            <th colSpan={2} className="pb-3 text-left font-normal">
              <PanelTitle
                id="top-sellers-heading"
                title="Top Sellers"
                href={TOP_SELLERS_URL}
              />
            </th>
            <th className="pb-3.5 text-right text-sm font-semibold text-foreground">
              Sale
            </th>
            <th className="pb-3.5 text-right text-sm font-semibold text-foreground">
              Price
            </th>
          </tr>
        </thead>
        <tbody>
          {topSellers?.map((topSeller, index) => (
            <tr
              key={topSeller.id}
              className="rise-in border-t border-border/70 transition-colors hover:bg-foreground/[0.04]"
              style={{ animationDelay: `${index * 35}ms` }}
            >
              <td className="py-2.5">
                <a
                  href={storeUrl(topSeller.id)}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={-1}
                  aria-hidden="true"
                  className="relative block aspect-[460/215] w-[72px] overflow-hidden rounded-md bg-muted sm:w-[107px]"
                >
                  <Image
                    src={topSeller.header_image || FALLBACK_IMAGE}
                    alt={topSeller.name}
                    fill
                    sizes="107px"
                    className="object-cover"
                  />
                </a>
              </td>
              <td className="py-2.5 pr-2 pl-3">
                <a
                  href={storeUrl(topSeller.id)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block truncate font-medium text-foreground transition-colors hover:text-primary focus-visible:text-primary"
                >
                  {topSeller.name}
                </a>
              </td>
              <td className="py-2.5 text-right">
                {!!topSeller.discount_percent && (
                  <Discount discount_percent={topSeller.discount_percent} />
                )}
              </td>
              <td className="py-2.5 text-right">
                <Price
                  {...(topSeller.discounted && {
                    discountedPrice: topSeller.original_price / 100,
                  })}
                  price={topSeller.final_price / 100}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}
