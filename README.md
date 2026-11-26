# GetRawData

An illustrated first-person industrial data website for buyers and prospective factory partners in West Bengal. Illustrations, planned workflows and industry examples are identified separately from verified company facts.

## Open the built website

The release ZIP includes a ready-built server. With Node.js 22.23.4 or newer installed, run this command in the extracted project folder, then open http://127.0.0.1:4321 in your browser.

```sh
node scripts/preview.mjs
```

The preview works offline. Press Ctrl+C to stop it.

## Develop and verify

```sh
npm ci
npm run dev:watch
npm run check
npm test
npm run build
```

Use `npm run dev` to serve the production build. With that server running in another terminal, `npm run qa` checks pages, local links and fragments, keyboard navigation, illustrated plates, form downloads, axe and screenshots. Set `CHROME_PATH` to your local Chrome or Chromium executable. CI uses the same checks. Source pages are under `src/pages`, shared records under `src/content/site.ts`, and the illustrations under `public/art`.

## Receive enquiries

Set `FORMSPREE_ENDPOINT` on the host to your verified Formspree form URL. Use a form with its intended recipient confirmed. The Worker checks the configured endpoint, validates consent and required fields, and forwards accepted submissions. Success appears only after the provider accepts a submission. Verify receipt in the intended inbox before public launch. Provider rate limits are handled and can be supplemented with a host rate limit on POST /api/enquiry.

Without a configured endpoint, all three forms offer a local text download. Drafts are held in the current page. Refreshing or leaving the page discards unsaved entries. For local preview, set the environment variable before starting Node. Astro development also supports the variable in a local .env file.

## Deployment

The build writes static pages, sitemap, social image and headers into `build/`. Cloudflare Pages can use `npm run build`, output directory `build`, and the included `functions/`. The same build packages a dependency-free ESM Worker into `dist/server/index.js` for the hosted website. Its embedded assets and request handlers are served from one origin.

The canonical domain in the supplied brief is getrawdata.xyz. Connecting a public domain requires the domain owner's hosting/DNS access. The brief's later WebGL, catalogue and gated-download features remain on the roadmap. Site-wide design and implementation decisions are in `docs/`.

## Field notebook edition (A–F)

The website now contains policy and data-rights pages, a sketchbook logo in five forms, four illustrated studies, an illustrative JSON annotation and an India context map highlighting West Bengal. Map source attribution appears on Industries. Industry markers show research targets. Anime.js loads locally when a visitor selects a plate with motion enabled. D3-geo is used at build time. Credits and licence notices are at /credits/.

The hosted website uses a D1 binding named DB for privacy and unsubscribe requests. Each receipt represents a request for manual review. There is no lead database and no marketing list. Review docs/rights-operations.md to exercise the operational workflow. On other hosts or the offline Node preview, configure a separate D1 binding and apply the SQL migration or supply a verified Formspree endpoint. Without either the page explains that delivery is unavailable. Neither proposed public mailbox has been verified. Verify the operator's ability to receive, act on, and close requests before the public launch.
