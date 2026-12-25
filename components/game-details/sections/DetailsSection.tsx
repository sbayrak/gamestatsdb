import { Award } from "lucide-react";
import { ReactNode } from "react";
import { getCategoryNames } from "../api";
import { NamedTag, StoreItem } from "../types";
import { formatDate } from "../utils";
import { Section } from "./Section";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-4 border-t border-border/50 py-2 first:border-t-0 first:pt-0">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-right text-foreground">{children}</dd>
    </div>
  );
}

/** Overview sidebar: key facts, player tags, features and awards. */
export async function DetailsSection({
  item,
  tags,
}: {
  item: StoreItem;
  tags: NamedTag[];
}) {
  const categoryNames = await getCategoryNames();
  // Different category ids can share a display name (e.g. two "Steam
  // Workshop" entries), so dedupe by name.
  const features = [
    ...new Set(
      [
        ...(item.categories?.supported_player_categoryids ?? []),
        ...(item.categories?.feature_categoryids ?? []),
        ...(item.categories?.controller_categoryids ?? []),
      ]
        .map((id) => categoryNames.get(id))
        .filter((name): name is string => !!name),
    ),
  ];
  const platforms = [
    item.platforms?.windows && "Windows",
    item.platforms?.mac && "macOS",
    item.platforms?.steamos_linux && "Linux",
  ].filter(Boolean);
  const languages = item.supported_languages?.filter((l) => l.supported) ?? [];
  const fullAudio = languages.filter((l) => l.full_audio).length;
  const developers = item.basic_info?.developers?.map((d) => d.name) ?? [];
  const publishers = item.basic_info?.publishers?.map((p) => p.name) ?? [];
  const franchises = item.basic_info?.franchises?.map((f) => f.name) ?? [];
  const awards = item.extra_details?.steam_award ?? [];
  const released = item.release?.is_coming_soon
    ? (item.release.coming_soon_display ?? "Coming soon")
    : formatDate(item.release?.steam_release_date);

  return (
    <Section id="details" title="About">
      <div className="flex flex-col gap-5 text-sm">
        {item.basic_info?.short_description && (
          <p className="text-foreground/80 md:hidden">{item.basic_info.short_description}</p>
        )}

        <dl>
          {developers.length > 0 && <Row label="Developer">{developers.join(", ")}</Row>}
          {publishers.length > 0 && <Row label="Publisher">{publishers.join(", ")}</Row>}
          {franchises.length > 0 && <Row label="Franchise">{franchises.join(", ")}</Row>}
          {released && <Row label="Released">{released}</Row>}
          <Row label="Platforms">{platforms.join(", ") || "–"}</Row>
          <Row label="Languages">
            <span className="num">{languages.length}</span>
            <span className="text-muted-foreground"> · {fullAudio} with audio</span>
          </Row>
          {item.game_rating?.rating && (
            <Row label="Age rating">
              <span className="uppercase">{item.game_rating.rating}</span>
            </Row>
          )}
        </dl>

        {tags.length > 0 && (
          <div>
            <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Player tags
            </h3>
            <ul className="flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <li key={tag.tagid} className="rounded-md bg-secondary px-2 py-1 text-secondary-foreground">
                  {tag.name}
                </li>
              ))}
            </ul>
          </div>
        )}

        {features.length > 0 && (
          <div>
            <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Features
            </h3>
            <ul className="flex flex-wrap gap-1.5">
              {features.map((name) => (
                <li key={name} className="rounded-md border border-border/70 px-2 py-1 text-foreground/85">
                  {name}
                </li>
              ))}
            </ul>
          </div>
        )}

        {awards.length > 0 && (
          <ul className="flex flex-col gap-2">
            {awards.map((award) => (
              <li
                key={`${award.award_year}-${award.voteid}`}
                className="flex items-center gap-2.5 rounded-lg bg-gold/10 px-3 py-2"
              >
                <Award className="size-5 shrink-0 text-gold" aria-hidden="true" />
                <span>
                  <span className="font-medium text-foreground">
                    {award.localization?.title ?? "Steam Award"}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    Steam Awards {award.award_year}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Section>
  );
}
