/* global __dirname */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Steam responses aren't stored, so a page that reads them without these
 * exports renders on every visit. Uncached game pages used up the hosting
 * plan's CPU and took the site down in January 2027.
 */
const READS_STEAM = /@\/components\/(game-details|overview)/;

const pages = readdirSync(__dirname, { recursive: true, encoding: "utf8" })
  .filter((file) => /(^|[\\/])(page\.tsx|sitemap\.ts)$/.test(file))
  .map((file) => ({ file, source: readFileSync(join(__dirname, file), "utf8") }))
  .filter(({ source }) => READS_STEAM.test(source));

describe("pages that read Steam data", () => {
  it("finds them", () => {
    expect(pages.length).toBeGreaterThanOrEqual(6);
  });

  it.each(pages)("$file is cached for at least an hour", ({ source }) => {
    expect(source).toMatch(/^export const dynamic = "force-static";/m);
    const revalidate = source.match(/^export const revalidate = (\d+);/m)?.[1];
    expect(Number(revalidate)).toBeGreaterThanOrEqual(3600);
  });
});
