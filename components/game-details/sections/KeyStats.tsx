import { Check, CircleHelp, Info, X } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { getConcurrentRank, getCurrentPlayers } from "../api";
import { DeckCompat, DeckCompatCategory, StoreItem } from "../types";
import { LivePlayers } from "./LivePlayers";
import { DECK_LABELS, formatCompact } from "../utils";

/** Green / amber / red by score, matching how Steam colors review labels. */
export function scoreTone(percent: number, good = 70, mixed = 40) {
  if (percent >= good) return "text-positive";
  if (percent >= mixed) return "text-primary";
  return "text-negative";
}

export const DECK_STYLES: Record<
  DeckCompat,
  { icon: typeof Check; className: string }
> = {
  [DeckCompatCategory.Verified]: { icon: Check, className: "bg-positive/15 text-positive" },
  [DeckCompatCategory.Playable]: { icon: Info, className: "bg-primary/15 text-primary" },
  [DeckCompatCategory.Unsupported]: { icon: X, className: "bg-negative/15 text-negative" },
  [DeckCompatCategory.Unknown]: { icon: CircleHelp, className: "bg-muted text-muted-foreground" },
};

function Stat({
  label,
  children,
  detail,
  className,
}: {
  label: ReactNode;
  children: ReactNode;
  detail?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-0.5 bg-card/95 px-4 py-3 backdrop-blur-md sm:px-5 sm:py-4", className)}>
      <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="num truncate text-2xl font-semibold text-foreground sm:text-[1.75rem]">
        {children}
      </dd>
      {detail && (
        <dd className="truncate text-xs text-muted-foreground">{detail}</dd>
      )}
    </div>
  );
}

function StripShell({ children }: { children: ReactNode }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border/70 bg-border/60 shadow-xl shadow-black/30 sm:grid-cols-3 lg:grid-cols-5">
      {children}
    </dl>
  );
}

/** Same footprint as the strip, shown while live numbers load. */
export function KeyStatsSkeleton() {
  return (
    <StripShell>
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="flex flex-col gap-2 bg-card/95 px-5 py-4" aria-hidden="true">
          <div className="h-3 w-20 animate-pulse rounded bg-muted" />
          <div className="h-7 w-24 animate-pulse rounded bg-muted" />
        </div>
      ))}
    </StripShell>
  );
}

/** Stats strip that overlaps the hero's bottom edge. */
export async function KeyStats({ item }: { item: StoreItem }) {
  const [players, chart] = await Promise.all([
    getCurrentPlayers(item.id),
    getConcurrentRank(item.id),
  ]);
  const reviews = item.reviews?.summary_filtered;
  const metacritic = item.extra_details?.metacritic;
  const achievementCount = item.extra_details?.links_and_info?.achievement_count;
  const deck = item.platforms?.steam_deck_compat_category ?? DeckCompatCategory.Unknown;
  const deckStyle = DECK_STYLES[deck];
  const DeckIcon = deckStyle.icon;

  return (
    <StripShell>
      <Stat
        className="col-span-2 sm:col-span-1"
        label={
          <>
            <span className="relative flex size-2" aria-hidden="true">
              <span className="absolute inline-flex size-full rounded-full bg-positive opacity-60 motion-safe:animate-ping" />
              <span className="relative inline-flex size-2 rounded-full bg-positive" />
            </span>
            Playing now
          </>
        }
        detail={
          chart
            ? `#${chart.rank} today · peak ${formatCompact(chart.peak_in_game)}`
            : "Live from Steam"
        }
      >
        {/* null: Steam has no count for this app, so don't ask again. */}
        {players === null ? "–" : <LivePlayers appid={item.id} initial={players} />}
      </Stat>

      <Stat
        label="User reviews"
        detail={reviews && `${reviews.review_score_label} · ${formatCompact(reviews.review_count)}`}
      >
        {reviews?.review_count ? (
          <span className={scoreTone(reviews.percent_positive)}>
            {reviews.percent_positive}%
          </span>
        ) : (
          "–"
        )}
      </Stat>

      <Stat label="Metacritic" detail={metacritic ? "Critic score" : "Not rated"}>
        {metacritic ? (
          <span className={scoreTone(metacritic.score, 75, 50)}>{metacritic.score}</span>
        ) : (
          "–"
        )}
      </Stat>

      <Stat label="Achievements" detail={achievementCount ? "On Steam" : "None"}>
        {achievementCount ?? "–"}
      </Stat>

      <Stat label="Steam Deck" detail="Valve compatibility" className="sm:col-span-2 lg:col-span-1">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 font-sans text-base font-semibold",
            deckStyle.className,
          )}
        >
          <DeckIcon className="size-4" aria-hidden="true" />
          {DECK_LABELS[deck]}
        </span>
      </Stat>
    </StripShell>
  );
}
