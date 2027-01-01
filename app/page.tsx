import Hero from "@/components/overview/hero/hero";
import {
  Specials,
  StatsBento,
  TopSellers,
  Trending,
} from "@/components/overview";
import { SITE_DESCRIPTION, SITE_NAME } from "@/shared/constants/site";
import { JsonLd, pageMetadata, siteJsonLd } from "@/shared/seo";

export const dynamic = "force-static";
export const revalidate = 3600;

export const metadata = pageMetadata({
  title: `${SITE_NAME}: Live Steam Stats, Player Counts & Charts`,
  description: SITE_DESCRIPTION,
  path: "/",
  absoluteTitle: true,
});

export default async function Home() {
  return (
    <div className="flex w-full flex-col pb-20">
      <JsonLd data={siteJsonLd()} />
      <Hero />
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 pt-6 sm:gap-6 sm:px-6">
        <StatsBento />
        <div className="grid grid-cols-1 gap-5 sm:gap-6 xl:grid-cols-2">
          <Trending />
          <TopSellers />
        </div>
        <Specials />
      </div>
    </div>
  );
}
