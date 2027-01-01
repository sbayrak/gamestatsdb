import Link from "next/link";
import { gameDetailsPath } from "@/shared/utils";
import { Monitor, Apple, Gamepad2, ChevronRight } from "lucide-react";

export interface SteamApp {
  id: number;
  name: string;
  tiny_image: string;
  platforms?: { windows: boolean; mac: boolean; linux: boolean };
}

interface SearchResultItemProps {
  app: SteamApp;
  /** Called when the result is picked, so the overlay can close. */
  onSelect?: () => void;
}

export default function SearchResultItem({ app, onSelect }: SearchResultItemProps) {
  return (
    <Link
      href={gameDetailsPath(app.id, app.name)}
      prefetch={false}
      onClick={onSelect}
      className="group flex items-center gap-4 py-0 pr-4 transition-colors hover:bg-foreground/[0.05] active:bg-foreground/[0.08] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <div className="relative h-[45px] w-[120px] shrink-0 overflow-hidden bg-muted">
        <img
          src={app.tiny_image}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover"
        />
      </div>

      <div className="flex min-w-0 flex-grow flex-col justify-center">
        <h3 className="truncate font-medium leading-tight text-foreground transition-colors group-hover:text-primary">
          {app.name}
        </h3>
      </div>

      <div className="flex items-center gap-2 text-muted-foreground">
        {app.platforms?.windows && (
          <Monitor size={15} aria-label="Windows" />
        )}
        {app.platforms?.mac && <Apple size={15} aria-label="macOS" />}
        {app.platforms?.linux && <Gamepad2 size={15} aria-label="Linux" />}
        <ChevronRight
          size={16}
          aria-hidden="true"
          className="ml-1 text-muted-foreground/50 transition-transform motion-safe:group-hover:translate-x-0.5"
        />
      </div>
    </Link>
  );
}
