import type { Metadata } from "next";
import { MissingPage } from "@/components/game-details/MissingPage";

export const metadata: Metadata = { title: "Game or page not in our charts" };

export default function NotFound() {
  return (
    <>
      <noscript>This page needs JavaScript to load.</noscript>
      <MissingPage />
    </>
  );
}
