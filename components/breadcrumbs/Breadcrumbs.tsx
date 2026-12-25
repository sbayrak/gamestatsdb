import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { breadcrumbJsonLd, JsonLd, type BreadcrumbItem } from "@/shared/seo";

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

/** Visible breadcrumb trail plus its BreadcrumbList structured data. */
export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className={cn("text-sm", className)}>
      <JsonLd data={breadcrumbJsonLd(items)} />
      <ol className="flex min-w-0 flex-wrap items-center gap-1 text-foreground/70">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.name}-${index}`} className="flex min-w-0 items-center gap-1">
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="transition-colors hover:text-primary focus-visible:text-primary"
                >
                  {item.name}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className="truncate text-foreground/90"
                >
                  {item.name}
                </span>
              )}
              {!isLast && (
                <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
