"use client";

import { ReactNode, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface SectionNavItem {
  id: string;
  label: string;
}

function revealInStrip(nav: HTMLElement, link: HTMLElement) {
  const left = link.offsetLeft - nav.offsetLeft;
  const right = left + link.offsetWidth;
  if (left < nav.scrollLeft || right > nav.scrollLeft + nav.clientWidth) {
    nav.scrollTo({ left: left - 16 });
  }
}

/**
 * Sticky in-page tabs with scrollspy.
 *
 * Native path (Chrome/Edge 140+): `scroll-target-group: auto` makes the
 * browser track the current section; we read it via `:target-current` and
 * mirror it to `aria-current`. Fallback: an IntersectionObserver sets
 * `aria-current` as sections cross the middle of the viewport. The active
 * style keys off `aria-current` (globals.css), so both paths look the same.
 */
export function SectionNav({
  items,
  action,
  className,
}: {
  items: SectionNavItem[];
  /** Pinned to the right end of the bar, outside the scrolling tabs. */
  action?: ReactNode;
  className?: string;
}) {
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const links = [...nav.querySelectorAll<HTMLAnchorElement>("a[href^='#']")];

    const markCurrent = (current: Element | null) => {
      for (const link of links) {
        const active = link === current;
        link.setAttribute("aria-current", active ? "true" : "false");
        // Keep the active tab visible when the strip scrolls horizontally.
        // (Not scrollIntoView: it can interrupt the page's smooth scroll.)
        if (active) revealInStrip(nav, link);
      }
    };

    if (CSS.supports("scroll-target-group: auto")) {
      // Native tracking: the browser updates :target-current during
      // rendering, after rAF callbacks run, so read it one frame later.
      let frame = 0;
      const sync = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          frame = requestAnimationFrame(() =>
            markCurrent(nav.querySelector("a:target-current")),
          );
        });
      };
      sync();
      document.addEventListener("scroll", sync, { passive: true });
      document.addEventListener("scrollend", sync);
      return () => {
        cancelAnimationFrame(frame);
        document.removeEventListener("scroll", sync);
        document.removeEventListener("scrollend", sync);
      };
    }

    const byId = new Map(links.map((link) => [link.hash.slice(1), link]));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          markCurrent(byId.get(entry.target.id) ?? null);
        }
      },
      { rootMargin: "-45% 0px -55% 0px", threshold: 0 },
    );
    for (const id of byId.keys()) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [items]);

  return (
    <div
      className={cn(
        "sticky top-14 z-30 border-b border-border/60 bg-background/80 backdrop-blur-md",
        className,
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 sm:px-6">
        <nav
          ref={navRef}
          aria-label="Game sections"
          className="section-nav flex min-w-0 flex-1 gap-1 overflow-x-auto [scrollbar-width:none]"
        >
          {items.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="relative shrink-0 whitespace-nowrap px-3 py-3.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
            >
              {item.label}
            </a>
          ))}
        </nav>
        {action}
      </div>
    </div>
  );
}
