import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ReactNode } from "react";

interface PanelTitleProps {
  id?: string;
  title: string;
  href?: string;
}

/**
 * Panel heading: large title with an arrow that links to the full list.
 * Site paths ("/most-played") stay in the tab; other URLs open a new one.
 */
export function PanelTitle({ id, title, href }: PanelTitleProps) {
  const text = (
    <>
      {title}
      {href && (
        <ArrowRight
          className="size-5 shrink-0 transition-transform group-hover/title:translate-x-0.5"
          aria-hidden="true"
        />
      )}
    </>
  );

  return (
    <h2
      id={id}
      className="text-xl font-medium leading-tight text-foreground sm:text-[1.375rem]"
    >
      {href?.startsWith("/") ? (
        <Link
          href={href}
          className="group/title inline-flex items-center gap-1.5 transition-colors hover:text-primary"
        >
          {text}
        </Link>
      ) : href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="group/title inline-flex items-center gap-1.5 transition-colors hover:text-primary"
        >
          {text}
        </a>
      ) : (
        <span className="inline-flex items-center gap-1.5">{text}</span>
      )}
    </h2>
  );
}

interface PanelProps {
  id?: string;
  className?: string;
  children: ReactNode;
}

/** Rounded data panel on a slightly lighter surface than the page. */
export function Panel({ id, className, children }: PanelProps) {
  return (
    <section
      id={id}
      aria-labelledby={id ? `${id}-heading` : undefined}
      className={cn(
        "scroll-mt-20 rounded-xl border border-border/60 bg-card px-4 pt-4 pb-3 text-card-foreground sm:px-5 sm:pt-5",
        className,
      )}
    >
      {children}
    </section>
  );
}
