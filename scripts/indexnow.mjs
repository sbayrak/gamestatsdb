#!/usr/bin/env node
// Sends every URL in the live sitemap to IndexNow (Bing, Yandex, Seznam,
// Naver), so new and changed pages get crawled within hours instead of days.
//
//   pnpm indexnow            submit the live sitemap
//   pnpm indexnow --dry-run  show what would be sent, send nothing
//
// The key is public by design: search engines check it against
// public/<key>.txt to confirm the URLs belong to this site.

const SITE = (process.env.SITE_URL || "https://www.gamestatsdb.com").replace(/\/+$/, "");
const KEY = "5e1a96f2b5cb435895ec177a094172a2";
const KEY_LOCATION = `${SITE}/${KEY}.txt`;
const ENDPOINT = "https://api.indexnow.org/indexnow";
// IndexNow accepts at most 10,000 URLs per request.
const MAX_URLS = 10_000;

const RESPONSES = {
  200: "OK: URLs submitted",
  202: "Accepted: key validation pending, URLs will be processed",
  400: "Bad request: invalid format",
  403: "Forbidden: the key file is missing or doesn't match the key",
  422: "Unprocessable: URLs don't belong to the host, or the key doesn't match",
  429: "Too many requests: wait before submitting again",
};

const dryRun = process.argv.includes("--dry-run");

async function main() {
  // The key file must be live first, or IndexNow answers 403.
  const keyRes = await fetch(KEY_LOCATION);
  const keyText = keyRes.ok ? (await keyRes.text()).trim() : "";
  if (keyText !== KEY) {
    throw new Error(
      `Key file ${KEY_LOCATION} returned HTTP ${keyRes.status}${keyRes.ok ? " with the wrong contents" : ""}. Deploy public/${KEY}.txt first.`,
    );
  }

  const sitemapRes = await fetch(`${SITE}/sitemap.xml`);
  if (!sitemapRes.ok) throw new Error(`sitemap.xml returned HTTP ${sitemapRes.status}`);
  const sitemap = await sitemapRes.text();
  const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => m[1].trim())
    .slice(0, MAX_URLS);
  if (!urlList.length) throw new Error("No URLs found in sitemap.xml");

  const body = { host: new URL(SITE).host, key: KEY, keyLocation: KEY_LOCATION, urlList };
  console.log(`Key file OK. ${urlList.length} URLs from ${SITE}/sitemap.xml`);

  if (dryRun) {
    console.log("Dry run, nothing sent. First URLs:");
    for (const url of urlList.slice(0, 5)) console.log(`  ${url}`);
    return;
  }

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
  });
  console.log(`IndexNow: HTTP ${res.status}, ${RESPONSES[res.status] ?? "unexpected response"}`);
  if (res.status >= 300) process.exitCode = 1;
}

main().catch((error) => {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
});
