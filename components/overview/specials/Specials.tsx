import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Panel, PanelTitle } from "@/components/ui/panel";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { getSpecialsData } from "../top-sellers/api";
import CardImage from "../top-sellers/components/CardImage/CardImage";
import Discount from "../top-sellers/components/Discount/Discount";
import { saleEndsLabel } from "./utils";

const SPECIALS_URL = "https://store.steampowered.com/specials";

const ARROW_CLASSES =
  "static size-8 translate-y-0 cursor-pointer rounded-md border-border bg-transparent text-foreground hover:bg-foreground/[0.07] disabled:opacity-30";

export default async function Specials() {
  const specials = await getSpecialsData();

  if (!specials?.length) return null;

  // Read the clock once per render (server-side, revalidated hourly).
  const now = new Date();

  return (
    <Panel id="specials">
      <Carousel opts={{ align: "start", loop: false }} className="w-full">
        <div className="mb-4 flex items-center justify-between gap-4">
          <PanelTitle
            id="specials-heading"
            title="Steam Specials"
            href={SPECIALS_URL}
          />
          <div className="flex gap-1.5">
            <CarouselPrevious className={ARROW_CLASSES} />
            <CarouselNext className={ARROW_CLASSES} />
          </div>
        </div>

        {/* Extra room inside the clipping viewport (pulled back with negative
            margins) so the hover lift and glow aren't cut off. */}
        <CarouselContent viewportClassName="-mx-4 -mt-2 -mb-8 px-4 pt-2 pb-8">
          {specials.map((game) => {
            const endsLabel = saleEndsLabel(game.discount_expiration, now);

            return (
              <CarouselItem
                key={game.id}
                className="basis-[78%] sm:basis-1/2 md:basis-1/3 xl:basis-1/5"
              >
                <a
                  href={`https://store.steampowered.com/app/${game.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glow-card group block rounded-lg border border-transparent p-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <div className="relative overflow-hidden rounded-md">
                    <CardImage
                      src={game.large_capsule_image || game.header_image}
                      alt={game.name}
                    />
                  </div>
                  <div className="mt-2.5 flex items-center gap-2">
                    {!!game.discount_percent && (
                      <Discount discount_percent={game.discount_percent} />
                    )}
                    <span className="num font-semibold text-foreground">
                      €{(game.final_price / 100).toFixed(2)}
                    </span>
                    {game.original_price > game.final_price && (
                      <span className="num text-xs text-muted-foreground line-through">
                        €{(game.original_price / 100).toFixed(2)}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1 line-clamp-2 text-[1.0625rem] font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
                    {game.name}
                  </h3>
                  {endsLabel && (
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {endsLabel}
                    </p>
                  )}
                </a>
              </CarouselItem>
            );
          })}
        </CarouselContent>
      </Carousel>

      <div className="mt-4 border-t border-border/70 pt-3">
        <Link
          href={SPECIALS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-link hover:underline"
        >
          Browse all deals on Steam
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </Panel>
  );
}
