import Image from "next/image";
import Link from "next/link";

const FOOTER_LINKS = [
  { href: "/about", label: "About" },
  { href: "/disclaimer", label: "Disclaimer" },
  { href: "/data-source", label: "Data Source" },
  { href: "/contact", label: "Contact" },
];

export function Footer() {
  return (
    <footer className="mt-auto w-full border-t border-border/60 bg-topbar text-muted-foreground">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="flex max-w-2xl flex-col gap-3 text-xs leading-relaxed">
          <div className="flex items-center gap-2 text-base font-bold text-foreground">
            <Image src="/logo.png" alt="" width={22} height={22} />
            <span>
              Gamestats<span className="text-primary">DB</span>
            </span>
          </div>
          <p>
            Statistics and game information are sourced from{" "}
            <strong className="font-semibold text-foreground">Steam</strong>.
            This project is entirely independent and not endorsed by or
            associated with Valve Corporation. All registered names and marks
            belong to their respective owners.
          </p>
          <p>
            Built by{" "}
            <a
              href="https://suatbayrak.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary underline-offset-2 hover:underline"
            >
              Suat Bayrak
            </a>{" "}
            to help you discover unique gaming trends. ©{" "}
            {new Date().getFullYear()} GamestatsDB.
          </p>
        </div>

        <nav
          aria-label="Footer"
          className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium md:flex-col md:items-end"
        >
          {FOOTER_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="text-foreground/85 transition-colors hover:text-primary"
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}

export default Footer;
