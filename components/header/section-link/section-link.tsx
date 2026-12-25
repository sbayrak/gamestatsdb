"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ComponentProps, MouseEvent } from "react";

type SectionLinkProps = ComponentProps<typeof Link> & { href: string };

/**
 * Link to a section of the home page ("/#specials"). On the home page it
 * glides to the section instead of jumping; reduced-motion users get an
 * instant jump. From other pages it navigates normally.
 */
export default function SectionLink({ href, onClick, ...props }: SectionLinkProps) {
  const pathname = usePathname();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);

    const [path, id] = href.split("#");
    const isModified =
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (event.defaultPrevented || isModified || !id || pathname !== (path || "/")) {
      return;
    }

    const target = document.getElementById(id);
    if (!target) return;

    event.preventDefault();
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    window.history.pushState(null, "", `#${id}`);
  };

  return <Link href={href} onClick={handleClick} {...props} />;
}
