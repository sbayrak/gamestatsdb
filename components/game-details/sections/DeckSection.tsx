import { Check, CircleAlert, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { getDeckReport, getFrameRateStats } from "../api";
import { DeckCompatCategory } from "../types";
import { DECK_LABELS, formatCompact, humanizeDeckToken } from "../utils";
import { DECK_STYLES } from "./KeyStats";
import { EmptyState, Section } from "./Section";

/** Valve's per-test result: 4 pass, 3 note, 2 issue, 1 fail (undocumented). */
const RESULT_STYLES: Record<number, { icon: typeof Check; className: string }> = {
  4: { icon: Check, className: "text-positive" },
  3: { icon: Info, className: "text-primary" },
  2: { icon: CircleAlert, className: "text-primary" },
  1: { icon: X, className: "text-negative" },
};

const FPS_TARGET = 60;

/** Steam Deck verification + 30-day average frame rates. */
export async function DeckSection({ appid }: { appid: number }) {
  const [report, frameRates] = await Promise.all([
    getDeckReport(appid),
    getFrameRateStats(appid),
  ]);
  const category = report?.resolved_category ?? DeckCompatCategory.Unknown;
  const style = DECK_STYLES[category];
  const BadgeIcon = style.icon;

  return (
    <Section id="steam-deck" title="Steam Deck">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className={cn("inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-semibold", style.className)}>
          <BadgeIcon className="size-4" aria-hidden="true" />
          {DECK_LABELS[category]}
        </span>
        {report?.steamos_resolved_category !== undefined && (
          <span className="rounded-md bg-muted px-2.5 py-1 text-sm text-muted-foreground">
            SteamOS: {DECK_LABELS[report.steamos_resolved_category]}
          </span>
        )}
      </div>

      {report?.resolved_items?.length ? (
        <ul className="flex flex-col gap-2 text-sm">
          {report.resolved_items.map((result) => {
            const { icon: Icon, className } = RESULT_STYLES[result.display_type] ?? RESULT_STYLES[3];
            return (
              <li key={result.loc_token} className="flex items-start gap-2">
                <Icon className={cn("mt-0.5 size-4 shrink-0", className)} aria-hidden="true" />
                <span className="text-foreground/90">{humanizeDeckToken(result.loc_token)}</span>
              </li>
            );
          })}
        </ul>
      ) : (
        !report && <EmptyState>Valve hasn&apos;t tested this game on Steam Deck.</EmptyState>
      )}

      {frameRates.length > 0 && (
        <div className="mt-6 border-t border-border/60 pt-4">
          <h3 className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Average frame rate, last {frameRates[0].report_days} days
          </h3>
          <dl className="flex flex-col gap-3">
            {frameRates.map((cluster, index) => (
              // One <div> per dt/dd group is the only wrapper <dl> allows.
              <div
                key={cluster.clusterid}
                className="grid grid-cols-[1fr_auto] items-baseline text-sm"
              >
                {/* Cluster ids are undocumented hardware groups; label neutrally. */}
                <dt className="mb-1 text-muted-foreground">Hardware group {index + 1}</dt>
                <dd className="num mb-1 font-semibold text-foreground">{cluster.mean_frame_rate} fps</dd>
                <dd
                  className="col-span-2 h-1.5 overflow-hidden rounded-full bg-muted"
                  aria-hidden="true"
                >
                  <div
                    className="h-full rounded-full bg-data"
                    style={{ width: `${Math.min(100, (cluster.mean_frame_rate / FPS_TARGET) * 100)}%` }}
                  />
                </dd>
                <dd className="num col-span-2 mt-1 text-xs text-muted-foreground">
                  {formatCompact(Number(cluster.report_count))} reports
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-muted-foreground">Bars scale to 60 fps.</p>
        </div>
      )}
    </Section>
  );
}
