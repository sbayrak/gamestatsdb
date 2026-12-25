import Header from "@/components/header/header";
import { HEADER_HEIGHT } from "@/shared/constants/constants";
import { Footer } from "@/components/footer/footer";
import type { Metadata, Viewport } from "next";
import { Fira_Code, Fira_Sans } from "next/font/google";
import { ReactNode } from "react";
import "./globals.css";
import { Providers } from "@/components/providers";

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

export const metadata: Metadata = {
  title: "GamestatsDB | Steam Game Stats Database",
  description:
    "A database of Steam game statistics, including player counts, achievements, and more.",
  applicationName: "GamestatsDB",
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
