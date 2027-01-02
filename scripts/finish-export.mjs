/**
 * Runs after `next build`. Refuses to finish when Steam's data came back
 * incomplete, so a bad build never replaces the site that is online, then
 * writes the redirects from /game/730 to /game/730/counter-strike-2.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT = "out";
const MIN_GAME_PAGES = 120;
/** Game links each chart page needs before we trust it. */
const MIN_LINKS = {
  "index.html": 15,
  "most-played.html": 80,
  "top-sellers.html": 50,
  "deals.html": 5,
};
/** Nearly every popular game has these; many without means an outage. */
const MAX_SHARE_MISSING = 0.3;
const EMPTY_SECTIONS = [
  "Not enough reviews for a history chart yet.",
  "No similar games found.",
  "No announcements yet.",
  "Valve hasn&#x27;t tested this game on Steam Deck.",
];

const problems = [];

const gamesDir = join(OUT, "game");
const games = existsSync(gamesDir)
  ? readdirSync(gamesDir, { withFileTypes: true }).flatMap((entry) => {
      // A name with no Latin letters has no slug: /game/730.
      if (entry.isFile()) return entry.name.endsWith(".html") ? [{ file: entry.name }] : [];
      return readdirSync(join(gamesDir, entry.name))
        .filter((file) => file.endsWith(".html"))
        .map((file) => ({
          file: join(entry.name, file),
          redirect: `/game/${entry.name} /game/${entry.name}/${file.slice(0, -".html".length)} 308`,
        }));
    })
  : [];
if (games.length < MIN_GAME_PAGES) {
  problems.push(`only ${games.length} game pages (expected ${MIN_GAME_PAGES}+)`);
}

const pages = games.map(({ file }) => readFileSync(join(gamesDir, file), "utf8"));
for (const text of EMPTY_SECTIONS) {
  const missing = pages.filter((html) => html.includes(text)).length;
  if (missing > pages.length * MAX_SHARE_MISSING) {
    problems.push(`${missing} of ${pages.length} game pages say "${text}"`);
  }
}

for (const [file, minimum] of Object.entries(MIN_LINKS)) {
  const path = join(OUT, file);
  const html = existsSync(path) ? readFileSync(path, "utf8") : "";
  const links = new Set(html.match(/href="\/game\/\d+/g)).size;
  if (links < minimum) problems.push(`${file} links to ${links} games (expected ${minimum}+)`);
}

const sitemap = existsSync(join(OUT, "sitemap.xml"))
  ? readFileSync(join(OUT, "sitemap.xml"), "utf8")
  : "";
const listed = new Set(
  [...sitemap.matchAll(/<loc>https?:\/\/[^/]+\/game\/([^<]+)<\/loc>/g)].map(([, path]) => path),
);
const unlisted = games.filter(
  ({ file }) => !listed.has(file.slice(0, -".html".length).replaceAll("\\", "/")),
);
if (unlisted.length || listed.size !== games.length) {
  problems.push(
    `the sitemap lists ${listed.size} games, but ${games.length} were built (${unlisted.length} not listed)`,
  );
}

if (problems.length) {
  console.error(`Build rejected, Steam's data is incomplete:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}

writeFileSync(
  join(OUT, "_redirects"),
  [
    "/og /og.png 308",
    // Google must get this file itself, not a redirect to it without .html.
    ...readdirSync(OUT)
      .filter((file) => /^google[0-9a-f]+\.html$/.test(file))
      .map((file) => `/${file} /${file.slice(0, -".html".length)} 200`),
    ...games.flatMap(({ redirect }) => redirect ?? []),
  ].join("\n") + "\n",
);
console.log(`Export ready: ${games.length} game pages.`);
