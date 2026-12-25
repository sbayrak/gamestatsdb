import Header from "@/components/header/header";
import { HEADER_HEIGHT } from "@/shared/constants/constants";
import { Footer } from "@/components/footer/footer";
import type { Metadata, Viewport } from "next";
import { Fira_Code, Fira_Sans } from "next/font/google";
import { ReactNode } from "react";
import "./globals.css";
import { Providers } from "@/components/providers";
import {
  DEFAULT_OG_IMAGE,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "@/shared/constants/site";

// Font pairing from ui-ux-pro-max ("dashboard, data, analytics"):
// Fira Sans for text, Fira Code for numbers. Self-hosted by next/font.
const firaSans = Fira_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-fira-sans",
  display: "swap",
});

const firaCode = Fira_Code({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-fira-code",
  display: "swap",
});

// Defaults for every page. Canonical URLs are set per page (see
// shared/seo pageMetadata): a canonical here would be inherited by pages
// that forget theirs and point them all at the home page.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME}: Live Steam Stats, Player Counts & Charts`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", images: [DEFAULT_OG_IMAGE] },
  formatDetection: { telephone: false },
  appleWebApp: {
    title: "GamestatsDB",
    capable: true,
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#07080b",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${firaSans.variable} ${firaCode.variable}`}
    >
      <body className="antialiased flex flex-col min-h-screen">
        <Providers>
          <Header />
          {/* div below serves as a buffer header height */}
          <div className={HEADER_HEIGHT} />
          <main className="flex-grow">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
