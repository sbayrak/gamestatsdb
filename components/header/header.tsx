import { HEADER_HEIGHT } from "@/shared/constants/constants";
import Logo from "./logo/logo";
import Search from "./search/search";
import Link from "next/link";
import SectionLink from "./section-link/section-link";

const NAV_LINKS = [
  { href: "/#most-played", label: "Most Played" },
  { href: "/#top-sellers", label: "Top Sellers" },
  { href: "/#specials", label: "Specials" },
  { href: "/about", label: "About" },
];

export default function Header() {
  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 ${HEADER_HEIGHT} border-b border-border/60 bg-topbar`}
    >
      <div className="mx-auto flex h-full max-w-7xl items-center gap-3 px-4 sm:gap-4 sm:px-6">
        <Link
          href="/"
          aria-label="GamestatsDB home"
          className="flex h-full shrink-0 items-center"
        >
          <Logo size={30} />
        </Link>

        <div className="min-w-0 flex-1 md:max-w-sm">
          <Search />
        </div>

        <nav
          aria-label="Main"
          className="hidden h-full items-center gap-1 lg:flex"
        >
          {NAV_LINKS.map(({ href, label }) => (
            <SectionLink
              key={href}
              href={href}
              className="rounded-md px-3 py-1.5 text-[0.9375rem] font-medium text-foreground/90 transition-colors hover:bg-foreground/[0.07] hover:text-foreground"
            >
              {label}
            </SectionLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
