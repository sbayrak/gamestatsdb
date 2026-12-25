import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ReactNode } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs/Breadcrumbs";
import { formatUtcTimestamp } from "@/components/game-details/utils";
import { cn } from "@/lib/utils";

/** The chart pages, linked to each other so every list is a click away. */
export const LIST_PAGES = [
  {
    href: "/most-played",
    label: "Most played games",
    blurb: "Steam's top 100 games today",
  },
  {
    href: "/top-sellers",
    label: "Top sellers",
    blurb: "Steam's best sellers this week",
  },
  {
    href: "/deals",
    label: "Deals",
    blurb: "Popular games on sale today",
  },
] as const;

export type ListPagePath = (typeof LIST_PAGES)[number]["href"];

interface ListPageProps {
  path: ListPagePath;
  title: string;
  /** Steam's own page for this chart, cited as the source. */
  source: { label: string; href: string };
  /** Plain-language answer to the page's question, built from live data. */
  summary?: ReactNode;
  children: ReactNode;
}

/** Shell for a chart page: breadcrumbs, H1, live summary, list, links. */
export function ListPage({
  path,
  title,
  source,
  summary,
  children,
}: ListPageProps) {
  // Rendered on the server at (re)validation, so this is when the data was read.
  const updated = new Date();

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 pt-6 pb-20 sm:gap-6 sm:px-6 sm:pt-8">
      <header className="flex flex-col gap-3">
        <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: title }]} />
        <h1 className="text-brand-gradient pb-1 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
          {title}
        </h1>
        {summary && (
          <div className="max-w-4xl space-y-2 text-base leading-relaxed text-foreground/80">
            {summary}
          </div>
        )}
        <p className="flex flex-wrap gap-x-2 gap-y-1 text-sm text-muted-foreground">
          <span>
            Updated{" "}
            <time dateTime={updated.toISOString()}>
              {formatUtcTimestamp(updated)}
            </time>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Source:{" "}
            <a
              href={source.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link hover:underline"
            >
              {source.label}
            </a>
          </span>
          <span aria-hidden="true">·</span>
          <Link href="/data-source" className="text-link hover:underline">
            How we get our data
          </Link>
        </p>
      </header>

      {children}

      <RelatedLists current={path} />
    </div>
  );
}

function RelatedLists({ current }: { current: ListPagePath }) {
  return (
    <nav aria-label="More Steam charts" className="mt-2">
      <h2 className="mb-3 text-lg font-medium text-foreground">
        More Steam charts
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {LIST_PAGES.filter((page) => page.href !== current).map((page) => (
          <li key={page.href}>
            <Link
              href={page.href}
              className={cn(
                "glow-card group flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-card px-5 py-4",
                "focus-visible:outline-2 focus-visible:outline-ring",
              )}
            >
              <span>
                <span className="block font-semibold text-foreground transition-colors group-hover:text-primary">
                  {page.label}
                </span>
                <span className="text-sm text-muted-foreground">{page.blurb}</span>
              </span>
              <ArrowRight className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
