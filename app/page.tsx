import Hero from "@/components/overview/hero/hero";
import {
  Specials,
  StatsBento,
  TopSellers,
  Trending,
} from "@/components/overview";

export default async function Home() {
  return (
    <div className="flex w-full flex-col pb-20">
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
