import { absoluteUrl, SITE_NAME, SITE_URL } from "@/shared/constants/site";

type JsonLdData = Record<string, unknown>;

/**
 * Structured data for search engines and AI answers (schema.org JSON-LD).
 * `<` is escaped so text from Steam can never close the script tag.
 */
export function JsonLd({ data }: { data: JsonLdData | JsonLdData[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export interface BreadcrumbItem {
  name: string;
  /** Site path. The last crumb (the current page) may leave it out. */
  href?: string;
}

export function breadcrumbJsonLd(items: BreadcrumbItem[]): JsonLdData {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.href && { item: absoluteUrl(item.href) }),
    })),
  };
}

export interface ItemListEntry {
  name: string;
  /** Site path of the entry's page. */
  href: string;
}

/** A ranked list of pages on this site (most played, top sellers, …). */
export function itemListJsonLd(
  name: string,
  entries: ItemListEntry[],
): JsonLdData {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: entries.length,
    itemListOrder: "https://schema.org/ItemListOrderAscending",
    itemListElement: entries.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      url: absoluteUrl(entry.href),
    })),
  };
}

/** Who runs the site; shown on the home page. */
export function siteJsonLd(): JsonLdData[] {
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL,
      description:
        "Live Steam game statistics: player counts, charts, top sellers, deals and reviews.",
      inLanguage: "en",
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: absoluteUrl("/logo.png"),
    },
  ];
}
