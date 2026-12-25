"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, Play, X } from "lucide-react";
import {
  type Dispatch,
  type RefObject,
  type SetStateAction,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";

export type MediaItem =
  | {
      kind: "trailer";
      id: string;
      title: string;
      poster: string;
      /** HLS stream; plays natively where supported. */
      hls: string;
      /** Short silent preview clip, used where HLS isn't supported. */
      preview?: string;
    }
  | { kind: "screenshot"; id: string; title: string; src: string };

function thumbOf(item: MediaItem) {
  return item.kind === "trailer" ? item.poster : item.src;
}

/**
 * Trailer stays a poster until clicked (no autoplay, so no surprise motion
 * or data use). Full HLS trailers play natively where the browser supports
 * them (Safari, most mobile browsers); elsewhere we play the silent preview
 * clip and link to the full trailer on Steam.
 */
function TrailerPlayer({
  item,
  storeUrl,
}: {
  item: Extract<MediaItem, { kind: "trailer" }>;
  storeUrl: string;
}) {
  const [playing, setPlaying] = useState(false);
  const [src, setSrc] = useState<{ url: string; full: boolean }>();

  const play = () => {
    const probe = document.createElement("video");
    const hlsOk = probe.canPlayType("application/vnd.apple.mpegurl") !== "";
    setSrc(
      hlsOk || !item.preview
        ? { url: item.hls, full: true }
        : { url: item.preview, full: false },
    );
    setPlaying(true);
  };

  if (playing && src) {
    return (
      <div className="relative size-full">
        <video
          className="size-full bg-black object-contain"
          src={src.url}
          poster={item.poster}
          controls
          autoPlay
          playsInline
          muted={!src.full}
          loop={!src.full}
          aria-label={item.title}
        />
        {!src.full && (
          <a
            href={storeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute top-3 right-3 rounded-md bg-black/70 px-2.5 py-1.5 text-xs font-medium text-white backdrop-blur hover:bg-black/85"
          >
            Preview clip · full trailer on Steam
          </a>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={play}
      className="group relative block size-full cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring"
      aria-label={`Play trailer: ${item.title}`}
    >
      <Image
        src={item.poster}
        alt=""
        fill
        sizes="(min-width: 1280px) 820px, (min-width: 1024px) 66vw, 100vw"
        className="object-cover"
      />
      <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-2xl shadow-black/50 transition-transform motion-safe:group-hover:scale-110">
          <Play className="ml-1 size-7 fill-current" aria-hidden="true" />
        </span>
      </span>
      <span className="absolute bottom-3 left-4 text-left text-sm font-medium text-white drop-shadow">
        {item.title}
      </span>
    </button>
  );
}

function Lightbox({
  screenshots,
  index,
  onIndex,
  dialogRef,
}: {
  screenshots: Extract<MediaItem, { kind: "screenshot" }>[];
  index: number;
  onIndex: Dispatch<SetStateAction<number>>;
  dialogRef: RefObject<HTMLDialogElement | null>;
}) {
  const count = screenshots.length;
  const shot = screenshots[index];
  const step = useCallback(
    (delta: number) => onIndex((index + delta + count) % count),
    [index, count, onIndex],
  );

  // Light dismiss: native `closedby="any"` where supported, click-outside
  // fallback elsewhere (Safari). Pointer position, not event.target, decides.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;
    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    const down = (e: PointerEvent) => (pressedOutside = outside(e));
    const up = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) dialog.close();
    };
    dialog.addEventListener("pointerdown", down);
    dialog.addEventListener("pointerup", up);
    return () => {
      dialog.removeEventListener("pointerdown", down);
      dialog.removeEventListener("pointerup", up);
    };
  }, [dialogRef]);

  return (
    <dialog
      ref={dialogRef}
      // closedby isn't in React's types yet; pass it through as an attribute.
      {...({ closedby: "any" } as object)}
      aria-label="Screenshot viewer"
      className="lightbox m-auto w-[min(92vw,1280px)] max-w-none overflow-visible bg-transparent p-0 text-foreground"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
    >
      {shot && (
        <figure className="flex flex-col gap-3">
          <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black">
            <Image
              src={shot.src}
              alt={shot.title}
              fill
              sizes="92vw"
              className="object-contain"
            />
          </div>
          <figcaption className="flex items-center justify-between gap-3 text-sm">
            <span className="num text-muted-foreground" aria-live="polite">
              {index + 1} / {count}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous screenshot"
                className="flex size-11 cursor-pointer items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next screenshot"
                className="flex size-11 cursor-pointer items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
              >
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
              <form method="dialog">
                <button
                  autoFocus
                  aria-label="Close viewer"
                  className="flex size-11 cursor-pointer items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
                >
                  <X className="size-5" aria-hidden="true" />
                </button>
              </form>
            </div>
          </figcaption>
        </figure>
      )}
    </dialog>
  );
}

/** Main viewer + thumbnail strip + fullscreen screenshot lightbox. */
export function MediaGallery({
  items,
  storeUrl,
}: {
  items: MediaItem[];
  storeUrl: string;
}) {
  const [selected, setSelected] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const screenshots = items.filter(
    (i): i is Extract<MediaItem, { kind: "screenshot" }> => i.kind === "screenshot",
  );
  const current = items[selected];

  const openLightbox = (item: MediaItem) => {
    const i = screenshots.findIndex((s) => s.id === item.id);
    if (i < 0) return;
    setLightboxIndex(i);
    dialogRef.current?.showModal();
  };

  if (!current) return null;

  return (
    <div className="flex flex-col gap-2">
      <div className="relative aspect-video overflow-hidden rounded-lg bg-black">
        {current.kind === "trailer" ? (
          <TrailerPlayer key={current.id} item={current} storeUrl={storeUrl} />
        ) : (
          <button
            type="button"
            onClick={() => openLightbox(current)}
            className="group relative block size-full cursor-zoom-in focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring"
            aria-label={`View ${current.title} fullscreen`}
          >
            <Image
              src={current.src}
              alt={current.title}
              fill
              sizes="(min-width: 1280px) 820px, (min-width: 1024px) 66vw, 100vw"
              className="object-cover"
            />
            <span className="absolute right-3 bottom-3 flex size-9 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              <Expand className="size-4" aria-hidden="true" />
            </span>
          </button>
        )}
      </div>

      <ul
        className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]"
        aria-label="Media"
      >
        {items.map((item, i) => (
          <li key={item.id} className="shrink-0">
            <button
              type="button"
              onClick={() => setSelected(i)}
              aria-label={item.kind === "trailer" ? `Trailer: ${item.title}` : item.title}
              aria-pressed={i === selected}
              className={cn(
                "relative block aspect-video w-28 cursor-pointer overflow-hidden rounded-md bg-muted ring-2 ring-transparent transition-[box-shadow,opacity] sm:w-32",
                i === selected ? "ring-primary" : "opacity-60 hover:opacity-100",
              )}
            >
              <Image src={thumbOf(item)} alt="" fill sizes="128px" className="object-cover" />
              {item.kind === "trailer" && (
                <span className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <Play className="size-5 fill-white text-white" aria-hidden="true" />
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      {screenshots.length > 0 && (
        <Lightbox
          screenshots={screenshots}
          index={lightboxIndex}
          onIndex={setLightboxIndex}
          dialogRef={dialogRef}
        />
      )}
    </div>
  );
}
