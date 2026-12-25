import type { Metadata } from "next";
import { DEFAULT_OG_IMAGE, SITE_NAME } from "@/shared/constants/site";

interface ShareImage {
  url: string;
  width?: number;
  height?: number;
  alt?: string;
}

interface PageMetadataOptions {
  /** Page title without the " | GamestatsDB" suffix. */
  title: string;
  description: string;
  /** Site path of the page; becomes its canonical URL. */
  path: string;
  image?: ShareImage;
  /** Use the title as is, without the site-name template (home page). */
  absoluteTitle?: boolean;
}

/**
 * Title, description, canonical URL and social cards for one page.
 *
 * Next merges `openGraph` and `twitter` shallowly, so a page that sets them
 * replaces the layout's values entirely. Building them here every time keeps
 * site name, card type and fallback image on every page.
 */
export function pageMetadata({
  title,
  description,
  path,
  image,
  absoluteTitle = false,
}: PageMetadataOptions): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  const images = [
    image ?? {
      url: DEFAULT_OG_IMAGE,
      width: 1200,
      height: 630,
      alt: `${SITE_NAME}: live Steam stats`,
    },
  ];

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_US",
      title: fullTitle,
      description,
      url: path,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: images.map((i) => i.url),
    },
  };
}

/** Trims text to a meta-description length on a word boundary. */
export function clampDescription(text: string, maxLength = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) return clean;
  const cut = clean.slice(0, maxLength - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,.;:]$/, "")}…`;
}
