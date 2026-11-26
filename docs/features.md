# GetRawData — Feature Roadmap

> Status key: `todo` · `doing` · `done` · `deferred`. Priority: P0 (MVP) → P3. Status updated every session.
> Rule: ship the smallest credible MVP. Nothing in Phases 2+ starts until MVP exit criteria are met.

## MVP exit criteria
Site live on getrawdata.xyz; clear story; buyer + partner enquiry forms working; trust/data-responsibility page; Lighthouse ≥ 90 perf/a11y on mobile; zero unsupported claims.

## A. MVP essentials
| # | Feature | Purpose | User benefit | Pri | Depends on | Acceptance criteria | Status |
|---|---|---|---|---|---|---|---|
| A1 | Project scaffold + tokens | Foundation | Consistent build | P0 | architecture.md, design.md | Astro builds; tokens from design.md; CI runs build | done |
| A2 | Base layout, nav, footer, skip link | Shell | Orientation, a11y | P0 | A1 | Keyboard-complete; mobile sheet works; 4 widths pass | done |
| A3 | Homepage hero (static SVG sketch, draw-on CSS) | Explain GetRawData in 5 s | Instant clarity | P0 | A2 | Message legible without JS; reduced-motion shows final state | done |
| A4 | Pipeline section (capture→annotate→QA→dataset) | Show method | Trust in process | P0 | A3, schema §4 | Steps labelled `designed` unless evidenced | done |
| A5 | Trust & data responsibility page/block | Credibility | Buyers + factories see consent-first stance | P0 | schema §9 | No compliance/anonymity claims w/o evidence; lists permissions, consent, retention, redaction | done |
| A6 | Industries page | Show applicability | Buyer relevance | P0 | schema §5 | Illustrative drawings only; no real sites | done |
| A7 | For AI & Robotics + buyer enquiry form | Lead capture | Easy dataset discussion | P0 | schema §12, endpoint | Validated, honeypot, success/failure states, email delivered | doing — provider delivery pending |
| A8 | Become a Data Partner + partner form | Supply capture | Factories understand the process | P0 | schema §13 | Plain-language process; no confidential data requested | doing — recipient verification pending |
| A9 | About + Contact | Identity | Accountable humans | P0 | founder-supplied real bios | Only verified facts; real contact addresses | doing — verified bios and inbox pending |
| A10 | Privacy notice, 404, SEO/OG basics | Compliance, discoverability | Safe forms | P0 | — | Linked from forms; sitemap, meta, OG image | done |
| A11 | CI: build, links, axe, 4-width screenshots | Quality gate | Regressions caught | P0 | A1 | Runs on PR; failures block merge | doing — CI workflow implemented; remote run pending |

## B. Phase 2 improvements
| # | Feature | Purpose | Benefit | Pri | Depends | Acceptance | Status |
|---|---|---|---|---|---|---|---|
| B1 | Merge/split How-it-works into Data Collection + Data Processing pages | Depth | Buyer diligence | P1 | A4 | Content from real pilot only | deferred |
| B2 | Illustrated dataset-structure explorer (demo data, labelled) | Show deliverable format | Concrete picture of product | P1 | schema §11 | Marked "Illustrative"; keyboard operable | deferred |
| B3 | Bilingual (EN + Bengali) key pages | Local partner reach | Factory owners understand | P1 | A8 | Language switch; fonts support Bengali; reviewed by native speaker | deferred |
| B4 | Privacy-friendly analytics | Learn what works | Founders decide | P2 | A10 | Cookie-free; documented in privacy notice | deferred |
| B5 | Sample report PDF (real once pilot exists) | Credibility | Buyers see quality method | P2 | real pilot data | Evidence-backed; redacted | deferred |

## C. Advanced interactive experiences
| # | Feature | Purpose | Benefit | Pri | Depends | Acceptance | Status |
|---|---|---|---|---|---|---|---|
| C1 | WebGL hero: hatched first-person scene (Three.js) | Signature moment | Memorable, explains capture | P2 | A3, capability gate | Loads lazily; ≥ 50fps on mid laptop; static twin; context disposed | deferred |
| C2 | Sketch timeline scrub + auto-sketch playback | Interactive explanation | Control, delight | P2 | C1 | Keyboard slider; pause; reduced-motion safe | deferred |
| C3 | Hatching density / line intensity controls | Show the craft | Exploration | P3 | C1 | Labelled sliders, persisted in-session | deferred |
| C4 | Colour modes (teal/graphite/sepia/blueprint) | Brand expression | Personalisation | P3 | C1 | All pass contrast; default is teal | deferred |
| C5 | Guided camera studies / orbit | Narrative 3D | Depth | P3 | C1 | Touch + keyboard; no motion sickness defaults | deferred |

## D. Future backend functionality (only on validated demand)
| # | Feature | Trigger to build | Pri | Status |
|---|---|---|---|---|
| D1 | Gated sample downloads (signed URLs) | ≥ 3 buyers request samples | P3 | deferred |
| D2 | Lightweight CRM sync | > 20 leads/month | P3 | deferred |
| D3 | Dataset catalogue (CMS/DB) | ≥ 3 real datasets | P3 | deferred |
| D4 | Buyer portal / payments | Signed contracts | P3 | deferred |

## Recommendation
Do **A before any C**. The static sketch hero (A3) already delivers ~80% of the brand impact at ~5% of the risk. Build C1 only after A is live and measured.

## Founder-approved additions (A–F)

Policies, business details, asset credits, equal-weight consent choices, minimal enquiry fields and rights requests. Traced no-tagline logo set. New and supplied operator studies, downloadable synthetic annotation, interactive shaft/collar model, India overview and Bengal research-region detail, local Anime.js ink stroke. No Lightswind component was approved. The proposed mailboxes, real provider delivery, public DNS and evidence from a consented pilot require founder follow-through.
