import Image from "next/image";
import { Flame, TrendingUp, Users, BadgePercent } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { getTrendingGames } from "../trending/api";
import { getSpecialsData } from "../top-sellers/api";
import { steamAppDetailsUrl } from "../trending/utils";
import { biggestClimber, deepestDeal, totalPeak } from "./utils";

const formatNumber = (n: number) => new Intl.NumberFormat("en-US").format(n);

interface TileProps {
  href?: string;
  label: string;
  icon: ReactNode;
  className?: string;
  children: ReactNode;
}

function Tile({ href, label, icon, className, children }: TileProps) {
  const body = (
    <>
      <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        <span className="text-primary [&_svg]:size-3.5" aria-hidden="true">
          {icon}
        </span>
        {label}
      </p>
      {children}
    </>
  );
  const classes = cn(
    "glow-card group relative flex flex-col justify-between gap-3 overflow-hidden rounded-xl border border-border/60 bg-card p-4 sm:p-5",
    className,
  );

  return href ? (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        classes,
        "focus-visible:outline-2 focus-visible:outline-ring",
      )}
    >
      {body}
    </a>
  ) : (
    <div className={classes}>{body}</div>
  );
}

/**
 * Small game art for the 1x1 tiles. Steam header ratio (460:215) is reserved
 * up front so nothing shifts while it loads; sized for its ~88px slot.
 */
function GameThumb({ src }: { src?: string }) {
  if (!src) return null;

  return (
    <div className="relative aspect-[460/215] w-[5.5rem] shrink-0 overflow-hidden rounded-md bg-muted ring-1 ring-border/60">
      <Image
        src={src}
        alt=""
        fill
        sizes="88px"
        loading="lazy"
        className="object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-105"
      />
    </div>
  );
}

/**
 * Same layout for both 1x1 game tiles: art on the left, vertically centred
 * with a one-line name above a one-line value, so both tiles match.
 */
function GameStat({
  image,
  name,
  children,
}: {
  image?: string;
  name: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <GameThumb src={image} />
      <div className="flex min-w-0 flex-col justify-center gap-1">
        <p className="truncate leading-snug font-semibold text-foreground" title={name}>
          {name}
        </p>
        <p className="flex items-baseline gap-1.5 whitespace-nowrap">
          {children}
        </p>
      </div>
    </div>
  );
}

/** Bento strip of headline numbers (ui-ux-pro-max "Bento Box Grid"). */
export default async function StatsBento() {
  const [games, specials] = await Promise.all([
    getTrendingGames(),
    getSpecialsData(),
  ]);

  const top = games[0];
  if (!top) return null;

  const climber = biggestClimber(games);
  const deal = deepestDeal(specials);

  return (
    <section
      aria-label="Steam at a glance"
      className="grid auto-rows-[minmax(8.5rem,auto)] grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4"
    >
      {/* Big tile: the #1 game, artwork as background. */}
      <a
        href={steamAppDetailsUrl(top.appid.toString())}
        target="_blank"
        rel="noopener noreferrer"
        className="glow-card group relative isolate flex min-h-[15rem] flex-col justify-end overflow-hidden rounded-xl border border-border/60 bg-card p-5 focus-visible:outline-2 focus-visible:outline-ring sm:col-span-2 lg:row-span-2"
      >
        {top.header_image && (
          <Image
            src={top.header_image}
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="-z-20 object-cover opacity-70 transition-transform duration-700 ease-out motion-safe:group-hover:scale-105"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-t from-card via-card/80 to-card/10"
        />
        <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-gold uppercase">
          <Flame className="size-3.5" aria-hidden="true" />
          #1 most played today
        </p>
        <p className="mt-1 text-2xl font-bold leading-tight text-foreground sm:text-3xl">
          {top.name}
        </p>
        <p className="mt-2 flex items-baseline gap-2">
          <span className="num glow-text text-4xl font-semibold text-data sm:text-5xl">
            {formatNumber(top.peak_in_game)}
          </span>
          <span className="text-sm text-muted-foreground">
            daily peak players
          </span>
        </p>
      </a>

      <Tile
        label="Players across the top 10"
        icon={<Users />}
        className="sm:col-span-2"
      >
        <p>
          <span className="num glow-text block text-4xl font-semibold text-primary">
            {formatNumber(totalPeak(games))}
          </span>
          <span className="text-sm text-muted-foreground">
            daily peaks combined, from Steam charts
          </span>
        </p>
      </Tile>

      <Tile
        label="Biggest climber this week"
        icon={<TrendingUp />}
        href={
          climber
            ? steamAppDetailsUrl(climber.game.appid.toString())
            : undefined
        }
      >
        {climber ? (
          <GameStat
            image={climber.game.header_image}
            name={climber.game.name}
          >
            <span className="num text-xl font-semibold text-positive">
              ▲ {climber.places}
            </span>
            <span className="text-sm text-muted-foreground">
              {climber.places === 1 ? "place" : "places"}
            </span>
          </GameStat>
        ) : (
          <p className="text-sm text-muted-foreground">
            The top 10 held steady this week.
          </p>
        )}
      </Tile>

      <Tile
        label="Deepest deal"
        icon={<BadgePercent />}
        href={
          deal ? `https://store.steampowered.com/app/${deal.id}` : undefined
        }
      >
        {deal ? (
          <GameStat
            image={deal.header_image || deal.large_capsule_image}
            name={deal.name}
          >
            <span className="num text-xl font-semibold text-positive">
              -{deal.discount_percent}%
            </span>
            <span className="num text-sm text-muted-foreground">
              €{(deal.final_price / 100).toFixed(2)}
            </span>
          </GameStat>
        ) : (
          <p className="text-sm text-muted-foreground">
            No specials right now.
          </p>
        )}
      </Tile>
    </section>
  );
}
