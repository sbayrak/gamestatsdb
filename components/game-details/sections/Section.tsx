import { Panel, PanelTitle } from "@/components/ui/panel";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface SectionProps {
  id: string;
  title: string;
  href?: string;
  /** Small text or control on the right of the title. */
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}

/** A titled panel; every game-details section is one of these. */
export function Section({ id, title, href, aside, className, children }: SectionProps) {
  return (
    <Panel id={`${id}-panel`} className={cn("pb-5", className)}>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <PanelTitle id={`${id}-panel-heading`} title={title} href={href} />
        {aside && <div className="text-sm text-muted-foreground">{aside}</div>}
      </div>
      {children}
    </Panel>
  );
}

/** Suspense fallback with the same footprint as a loaded section. */
export function SectionSkeleton({
  title,
  className,
  rows = 3,
}: {
  title: string;
  className?: string;
  rows?: number;
}) {
  return (
    <Panel className={cn("pb-5", className)}>
      <p className="mb-4 text-xl font-medium text-foreground/80">{title}</p>
      <div className="flex flex-col gap-3" aria-hidden="true">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="h-10 animate-pulse rounded-md bg-muted" />
        ))}
      </div>
      <span className="sr-only">Loading {title}</span>
    </Panel>
  );
}

/** Shown inside a section when its endpoint returned nothing. */
export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="text-sm text-muted-foreground">{children}</p>;
}
