import Image from "next/image";
import { cn } from "@/lib/utils";
import { getAchievements } from "../api";
import { Achievement } from "../types";
import { achievementIconUrl, Rarity, RARITY_LABELS, rarityOf } from "../utils";
import { EmptyState, Section } from "./Section";

const VISIBLE = 10;

const TIERS: Rarity[] = ["ultra-rare", "very-rare", "rare", "uncommon", "common"];

/** Rarity colors: gold for the rarest, cooling down to slate. */
const TIER_STYLES: Record<Rarity, { bar: string; chip: string }> = {
  "ultra-rare": { bar: "bg-gold", chip: "bg-gold/15 text-gold" },
  "very-rare": { bar: "bg-bronze", chip: "bg-bronze/15 text-bronze" },
  rare: { bar: "bg-link", chip: "bg-link/15 text-link" },
  uncommon: { bar: "bg-data", chip: "bg-data/15 text-data" },
  common: { bar: "bg-silver/60", chip: "bg-silver/10 text-silver" },
};

function AchievementRow({ appid, achievement }: { appid: number; achievement: Achievement }) {
  const percent = Number(achievement.player_percent_unlocked);
  const rarity = rarityOf(percent);
  const description =
    achievement.hidden && !achievement.localized_desc
      ? "Hidden achievement"
      : achievement.localized_desc;

  return (
    <li className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-foreground/[0.03]">
      <Image
        src={achievementIconUrl(appid, achievement.icon)}
        alt=""
        width={48}
        height={48}
        className="size-12 shrink-0 rounded-md ring-1 ring-white/10"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-foreground">{achievement.localized_name}</p>
        <p className="truncate text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="flex w-24 shrink-0 flex-col items-end gap-1">
        <span className="num text-sm font-semibold text-foreground">{percent.toFixed(1)}%</span>
        <span className={cn("rounded px-1.5 py-px text-[0.6875rem] font-medium", TIER_STYLES[rarity].chip)}>
          {RARITY_LABELS[rarity]}
        </span>
      </div>
    </li>
  );
}

/** Rarity breakdown + achievements sorted rarest first. */
export async function AchievementsSection({ appid }: { appid: number }) {
  const achievements = await getAchievements(appid);

  if (achievements.length === 0) {
    return (
      <Section id="achievements" title="Achievements">
        <EmptyState>This game has no Steam achievements.</EmptyState>
      </Section>
    );
  }

  const sorted = [...achievements].sort(
    (a, b) => Number(a.player_percent_unlocked) - Number(b.player_percent_unlocked),
  );
  const counts = new Map<Rarity, number>(TIERS.map((t) => [t, 0]));
  let percentSum = 0;
  for (const a of sorted) {
    const p = Number(a.player_percent_unlocked);
    percentSum += p;
    const tier = rarityOf(p);
    counts.set(tier, (counts.get(tier) ?? 0) + 1);
  }
  const average = percentSum / sorted.length;
  const rarest = Number(sorted[0].player_percent_unlocked);

  return (
    <Section
      id="achievements"
      title="Achievements"
      aside={<span className="num">{sorted.length} total</span>}
    >
      <div className="mb-5 grid gap-4 sm:grid-cols-[auto_auto_1fr] sm:items-end sm:gap-8">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Avg. unlock rate</p>
          <p className="num text-2xl font-semibold text-foreground">{average.toFixed(1)}%</p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Rarest</p>
          <p className="num text-2xl font-semibold text-gold">{rarest.toFixed(1)}%</p>
        </div>
        <div>
          <div
            className="flex h-2.5 gap-0.5 overflow-hidden rounded-full"
            role="img"
            aria-label={TIERS.map((t) => `${counts.get(t)} ${RARITY_LABELS[t].toLowerCase()}`).join(", ")}
          >
            {TIERS.map((tier) =>
              counts.get(tier) ? (
                <div
                  key={tier}
                  className={TIER_STYLES[tier].bar}
                  style={{ flexGrow: counts.get(tier) }}
                />
              ) : null,
            )}
          </div>
          <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {TIERS.map((tier) => (
              <li key={tier} className="inline-flex items-center gap-1.5">
                <span className={cn("size-2 rounded-full", TIER_STYLES[tier].bar)} aria-hidden="true" />
                {RARITY_LABELS[tier]} <span className="num text-foreground/80">{counts.get(tier)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <ul className="grid gap-x-4 lg:grid-cols-2">
        {sorted.slice(0, VISIBLE).map((a) => (
          <AchievementRow key={a.internal_name} appid={appid} achievement={a} />
        ))}
      </ul>

      {sorted.length > VISIBLE && (
        <details className="group mt-2">
          <summary className="inline-flex min-h-11 cursor-pointer items-center rounded-md px-2 text-sm font-medium text-link hover:text-foreground">
            <span className="group-open:hidden">Show all {sorted.length} achievements</span>
            <span className="hidden group-open:inline">Show fewer</span>
          </summary>
          <ul className="grid gap-x-4 lg:grid-cols-2">
            {sorted.slice(VISIBLE).map((a) => (
              <AchievementRow key={a.internal_name} appid={appid} achievement={a} />
            ))}
          </ul>
        </details>
      )}
    </Section>
  );
}
