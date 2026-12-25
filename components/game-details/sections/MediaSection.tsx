import { MediaGallery, MediaItem } from "../media/MediaGallery";
import { StoreItem } from "../types";
import {
  storeFileUrl,
  storePageUrl,
  trailerPosterUrl,
  trailerVideoUrl,
} from "../utils";
import { EmptyState, Section } from "./Section";

/** Builds the gallery list: all-ages trailers first, then screenshots. */
export function mediaItems(item: StoreItem): MediaItem[] {
  const trailers = [
    ...(item.trailers?.highlights ?? []),
    ...(item.trailers?.other_trailers ?? []),
  ]
    .filter((t) => t.all_ages !== false && t.screenshot_full)
    .slice(0, 3)
    .flatMap((t): MediaItem[] => {
      const hls = t.adaptive_trailers?.find((a) => a.encoding.startsWith("hls"));
      if (!hls || !t.screenshot_full) return [];
      const preview = t.microtrailer?.find((f) => f.type === "video/mp4");
      return [
        {
          kind: "trailer",
          id: `trailer-${t.trailer_id}`,
          title: t.trailer_name,
          poster: trailerPosterUrl(t.trailer_url_format, t.screenshot_full),
          hls: trailerVideoUrl(hls.cdn_path),
          preview: preview && trailerVideoUrl(preview.filename),
        },
      ];
    });

  const screenshots = (item.screenshots?.all_ages_screenshots ?? [])
    .slice(0, 16)
    .map(
      (shot): MediaItem => ({
        kind: "screenshot",
        id: shot.filename,
        title: `${item.name} screenshot ${shot.ordinal}`,
        src: storeFileUrl(shot.filename),
      }),
    );

  return [...trailers, ...screenshots];
}

export function MediaSection({ item }: { item: StoreItem }) {
  const items = mediaItems(item);
  const trailerCount = items.filter((i) => i.kind === "trailer").length;

  return (
    <Section
      id="media"
      title="Media"
      aside={
        items.length > 0 &&
        `${trailerCount ? `${trailerCount} trailer${trailerCount > 1 ? "s" : ""} · ` : ""}${items.length - trailerCount} screenshots`
      }
    >
      {items.length ? (
        <MediaGallery items={items} storeUrl={storePageUrl(item.id)} />
      ) : (
        <EmptyState>No screenshots or trailers.</EmptyState>
      )}
    </Section>
  );
}
