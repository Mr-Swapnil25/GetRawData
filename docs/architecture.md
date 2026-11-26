# GetRawData — Architecture

> Permanent technical reference. Implementation notes, 23 November 2026. The MVP uses the released architecture below; WebGL sections describe future work.

## 1. Project overview
GetRawData (getrawdata.xyz) is an egocentric (first-person) data company starting in West Bengal, India. The website's jobs, in order: (1) establish credibility with AI/robotics buyers, (2) recruit factory/site partners, (3) capture qualified enquiries. It is a marketing + enquiry site, **not** a data marketplace.

## 2. Stack and justification
| Layer | Choice | Why |
|---|---|---|
| Framework | **Astro 7.4.13 + TypeScript** (static output) | Mostly content pages; ships zero JS by default; WebGL becomes an isolated, lazy "island". Supported by both design skills' workflows (they build in the project's own stack). |
| Styling | Plain CSS with custom properties (design tokens) in `src/styles/` | No build-time CSS framework needed; tokens map 1:1 to `design.md`. Tailwind is allowed only if it is already in the repo. |
| 3D / WebGL | **Three.js** (tree-shaken imports), loaded dynamically | Only on pages/sections that need it. |
| Content | Typed TypeScript records in `src/content/site.ts` | Editable by non-engineers; checked by TypeScript and kept alongside source provenance and status. |
| Forms | Static form → Cloudflare Pages Function (or Formspree/Web3Forms free tier) → email | No database, no auth. |
| Hosting | Cloudflare Pages (free) or Vercel hobby | Free, global CDN, HTTPS, preview deploys. |
| Package manager | npm (unless repo already uses pnpm/yarn) | Fewest surprises. Node **22.23.4+** (Taste Skill needs 22; Hallmark needs 18+). |
| Testing | Playwright/puppeteer-core + Chrome for screenshots; axe-core for a11y | Same browser tooling the design skills use. |

**If the repo already exists in another framework (Next.js, Vite, etc.), keep it** and adapt this document; do not migrate for taste.

## 3. Frontend architecture
```
src/
  pages/            # one file per route
  layouts/          # BaseLayout (head, nav, footer, skip link)
  components/
    ui/             # Button, Link, Tag, Annotation, PaperCard
    sections/       # Hero, Pipeline, Industries, TrustBlock, CTA
    sketch/         # SVG illustrations + WebGL island wrappers
  content/          # collections validated against schema.md
  styles/           # tokens.css, base.css, paper.css, motion.css
  lib/              # tiny pure helpers
  gl/               # Three.js code (never imported outside sketch/ islands)
public/             # fonts (self-hosted), textures, og images
docs/               # the five permanent documents
```

## 4. Component architecture
- Sections compose `ui/` primitives; primitives only read design tokens (never hex literals).
- Every animated component accepts `data-motion="none"` and respects `prefers-reduced-motion`.
- Content comes from props/collections — **no business claims hardcoded in components**.

## 5. Routing
Static, file-based: `/`, `/data-collection`, `/industries`, `/data-processing`, `/for-ai-robotics`, `/become-a-data-partner`, `/about`, `/contact`, `/trust` (data responsibility; promoted from homepage block once content exists), `/privacy`, `/404`. MVP may merge Data Collection + Data Processing into one `/how-it-works` page (see features.md).

## 6. Three.js / WebGL strategy
- Loaded via dynamic `import()` after `IntersectionObserver` + capability check; never in the critical path.
- **Capability gate:** WebGL2 available, `prefers-reduced-motion` not set, not `saveData`, viewport ≥ 768px or device memory adequate. Otherwise render the static SVG/PNG alternative.
- **One** canvas on screen at a time (max 1 context on mobile, ≤ 2 on desktop). Dispose geometry/materials/renderers on unmount; pause render loop when off-screen or tab hidden (render-on-demand, not a permanent 60fps loop).
- Assets: procedural geometry or a single compressed glTF (< 300 KB budget); no HDRI.
- Every WebGL element has a server-rendered static equivalent that carries the same meaning (e.g. an SVG of the first-person hand-and-tool view).

## 7. Shader architecture
`src/gl/shaders/` — small GLSL chunks composed with template strings:
- `hatch.frag` — cross-hatching: tone → hatch layer thresholds (uniform `uDensity`, `uIntensity`).
- `outline.vert/frag` — inverted-hull double outline with noise-based jitter (`uJitter`).
- `paper.frag` — paper grain overlay (or a CSS texture; prefer CSS where possible).
- `reveal.frag` — progressive draw-on via `uProgress` (0→1).
- Colour modes (teal/graphite/sepia/blueprint) are **uniform palettes**, not separate shaders.
All shaders: mediump-safe, no dynamic loops over large counts, tested on a mid-range phone. Compile failure → fallback, never a blank canvas.

## 8. State management
No global store. Astro islands hold local state; a tiny shared `sketchState` (progress, mode, density) uses a nanostores atom only if two islands must sync. URL hash only for plain `#section` anchors.

## 9. Data flow
Content files → build-time validation → static HTML. The only runtime data flow is: enquiry form → serverless function → email (+ optional spreadsheet row). No client-side fetching of business data.

## 10. Backend / API boundaries
MVP has **no backend of its own.** One endpoint: `POST /api/enquiry` (Pages Function) with honeypot field, server-side validation, rate limiting by the platform, and a plain-text email to the founders. It never stores dataset data.

## 11. Authentication / database
None for MVP. Revisit only when real buyers need gated sample access (then: signed, expiring links to object storage — not a custom auth system).

## 12. Files and assets
Fonts self-hosted (WOFF2, subset). Images: AVIF/WebP + width variants, explicit dimensions. SVG illustrations hand-optimised. **No real worker footage or factory imagery** is committed to the repo without a written release (see schema.md consent states). Placeholder imagery is labelled in alt text/filenames (`placeholder-*`).

## 13. Security
HTTPS only, HSTS, CSP (no inline scripts except hashed), no third-party trackers by default, form honeypot + server validation, no secrets in the repo (env vars on the host), dependency audit in CI (`npm audit --omit=dev`), email addresses obfuscated from trivial scrapers. A privacy page must exist before any analytics or forms go live.

## 14. Performance budget
LCP < 2.5 s on mid-range Android over 4G; CLS < 0.1; INP < 200 ms; initial JS (no WebGL) < 60 KB gz; WebGL chunk < 250 KB gz, lazy; total page weight (initial) < 1 MB. Measure with Lighthouse + real-device check.

## 15. Deployment
Git → GitHub → Cloudflare Pages (preview per branch, production on `main`). Domain `getrawdata.xyz` via Cloudflare DNS. CI: type-check, build, link check, axe, screenshot smoke at 4 widths.

## 16. Scalability
Static first. If dataset catalogue grows → content collection becomes a headless CMS or Postgres (Supabase free tier) behind the same schema. If gated downloads are needed → object storage + signed URLs. Each step is additive; nothing above has to be rewritten.

## 17. Open decisions (need founder input)
1. Hosting account (Cloudflare vs Vercel).
2. Enquiry destination (shared inbox address on getrawdata.xyz).
3. Whether `/trust` is MVP (recommended: yes).

## Release implementation

The original Astro 5 pin was upgraded after a dependency audit. The same static build runs on standalone Pages or inside the hosted Worker. Formspree is read from a host variable and is never exposed to the browser. No provider destination or public DNS was supplied. Local draft export works without either. No collection, analytics, customer or inventory claims have been added. The combined methodology route covers collection and processing.

## A–F release

Astro prerenders the India/Bengal map with D3-geo. The browser uses local map elements and controls. The assembly model projects three-dimensional cross-sections into SVG on input, with a static view. Anime.js is loaded on demand for a 250 ms annotation stroke. All browser assets are served from the same origin. The sole marketing-enquiry transport is a verified, operator-configured Formspree URL. Private rights requests can instead use a dedicated D1 binding (DB), declared in the hosting manifest. The SQL migration lives under drizzle/. The owner handles requests as described in rights-operations.md.
