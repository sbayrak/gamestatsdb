This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deployment

The site is plain files on Cloudflare Workers (`wrangler.jsonc`), which serves them for free and without limits.

- `pnpm build` writes every page to `out/`: the charts, plus a page for each of the ~160 games in them. It fails if Steam's data is incomplete, so a bad build never goes live.
- `worker/index.ts` answers `/api/*` (live player counts, search, games without a page). Free for 100,000 requests a day; if that runs out, pages keep working without live counts and search.
- Any other game loads in the browser through `404.html` (`components/game-details/MissingPage.tsx`).
- Every 3 hours the Worker calls a deploy hook, which rebuilds the site. The hook's address is the secret `DEPLOY_HOOK_URL`.

`pnpm preview` serves `out/` and the Worker locally. With `pnpm dev`, run `pnpm dev:api` next to it for live counts and search.
