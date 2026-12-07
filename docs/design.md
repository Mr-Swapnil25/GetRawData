# GetRawData — Design System

> Permanent visual identity reference. Status: DRAFT v0.1. This file is the **locked design source** that Hallmark's pre-flight and Taste Skill's token step must respect — they run in *custom / locked-system* mode, not by dealing a random theme.

## 1. Brand personality
Rigorous, patient, first-hand. A field notebook kept by people who actually go on site. Calm authority, never hype. Adjectives: **observed, measured, annotated, careful, international**. Not: playful, cartoonish, "futuristic neon", school-diary.

## 2. Visual philosophy: the interactive sketchbook
The page is paper; ink is evidence. Content is *drawn/annotated into* the page, not floated above it. Linework is deliberate and sparse. Effects exist to explain (how first-person capture works), never to decorate. One memorable idea per screen.

## 3. Colour (HEX)
| Token | HEX | Use |
|---|---|---|
| `--paper` | `#F4EFE4` | Page background |
| `--paper-shade` | `#EAE3D2` | Cards, section tint |
| `--paper-edge` | `#D9D0BA` | Hairline rules, borders |
| `--ink-teal` | `#0F4C4A` | Primary brand, headings, links, primary button |
| `--ink-teal-deep` | `#0A3433` | Hover/pressed, dark sections |
| `--ink-teal-soft` | `#5E8F8B` | Secondary linework, illustration fills (never body text) |
| `--graphite` | `#3A3D3F` | Body text |
| `--charcoal` | `#1D2021` | Max-contrast text, dark mode surface |
| `--sepia` | `#8A6B47` | Annotations, captions, tertiary accents |
| `--blueprint` | `#1F3A5F` | Blueprint mode ink only |
| `--redline` | `#A8482C` | Rare "correction mark" accent; errors |
Contrast (to verify in browser): teal-on-paper and graphite-on-paper target ≥ 7:1; sepia-on-paper is for ≥ 18px/600 or non-essential text only (≈ 4.5:1 — check). Never put `--ink-teal-soft` text on paper.
**Colour modes** (WebGL/illustration only): `teal` (default), `graphite`, `sepia`, `blueprint` (paper → `#16294A`, ink → `#DCE6F5`). UI chrome stays in default palette.

## 4. Typography
Self-hosted WOFF2. Final font choices must be confirmed by Hallmark's type check and a licence check.
- **Display:** a high-contrast editorial serif (candidates: *Fraunces*, *Newsreader*, *Instrument Serif*). Used for H1–H2 only.
- **Text:** a quiet humanist/grotesque sans (candidates: *Source Sans 3*, *Instrument Sans*). 17–18px body, line-height 1.6, 62–72ch measure.
- **Technical:** a mono (*IBM Plex Mono* / *JetBrains Mono*) for labels, coordinates, data fields, figure numbers.
- **Marginalia:** at most one handwritten face, used only for short margin notes (< 12 words, < 5% of text on any page). If it starts to read as "school notebook", remove it and use mono italics.
Scale (clamp-based): 12 / 14 / 17 / 21 / 28 / 40 / 56–88 (hero). Max 3 sizes per section.
**Banned (Hallmark "tells"):** eyebrow above every heading, tracked all-caps labels everywhere, one coloured word in headlines, an email signup at the end of every page.

## 5. Spacing and layout
- 4px base; scale 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128.
- 12-col grid, 1200px max content, **equal left/right edges**; generous asymmetric margins on desktop to host marginal annotations (≥1024px); annotations inline on mobile.
- One idea per screen at 1440×900; sections may exceed a screen on mobile.
- Hairline construction lines (1px, `--paper-edge` / `--ink-teal` at 30%) mark grid and alignment — they must align to the real grid.

## 6. Components
- **Buttons:** Primary = filled `--ink-teal`, paper text, 2px radius, hand-drawn underline stroke on hover (SVG, 200ms). Secondary = 1.5px teal outline. Min target 44×44. Visible focus ring: 2px `--redline` offset 2px.
- **Links:** teal, underlined with a slightly wavering SVG/`text-decoration-thickness` 1.5px.
- **Cards ("specimen cards"):** `--paper-shade`, 1px `--paper-edge`, corner tick marks, figure label in mono (`FIG. 03`).
- **Form fields:** bottom-rule inputs on paper, labels always visible, errors in `--redline` + text (not colour alone).
- **Annotation:** thin leader line + mono/hand caption; decorative ones `aria-hidden`.

## 7. Navigation
Sticky top bar, paper background with 1px bottom rule; wordmark left, 5–6 links, one primary CTA ("Discuss a dataset"). Mobile: full-screen sheet, focus-trapped, close on Esc. Skip-to-content link first in DOM. Current page marked with `aria-current` and an ink underline.

## 8. Paper and ink treatments
Paper grain: tiled 256px noise PNG/SVG at 3–5% opacity (CSS `background-image`), no per-frame filters. Ink: slight SVG turbulence displacement (`feTurbulence`, scale ≤ 1.5px) on illustrations only, applied at build time where possible. No parchment stains, torn edges, coffee rings, or ruled school-lines.

## 9. Illustration direction
First-person technical drawings: hands, tools, workstations, conveyor lines as seen through a head-mounted camera; construction lines, dimension arrows, small numbered callouts. Teal linework on paper, sepia annotations. Abstract and generic — **never depicting real workers or real factories** until authorised. Drawn once as SVG; reused across pages.

## 10. 3D principles
Purpose-first: the hero scene demonstrates "what the camera sees" (first-person frustum, hand, object). Low-poly or procedural geometry, orthographic-leaning camera, slow guided orbit, user-controlled scrub. No more than one canvas in view. Everything has a static equivalent.

## 11. GLSL principles
Hatch density keyed to light, not random noise; double outline with low-frequency jitter (≤ 1.5px equivalent); reveal driven by a single `uProgress`; palette from uniforms (the four modes). Mobile: lower resolution scale (0.75), fewer hatch layers. Failure → static fallback.

## 12. Animation rules
- Durations 150–400ms for UI, ≤ 1.2s for illustrative draw-ons; easing `cubic-bezier(.2,.7,.2,1)`.
- Allowed: stroke draw-on, tick/leader reveal, subtle paper-parallax (≤ 8px), mode crossfade.
- One hero entrance + at most two scroll moments per page.
- `prefers-reduced-motion`: no draw-on, no parallax, no auto-play; render final drawn state.
- No auto-playing loops longer than 5s; always pausable.

## 13. Responsive
Breakpoints verified at 390 / 768 / 1024 / 1440. Mobile: no WebGL by default (static SVG with CSS draw-on); tap targets ≥ 44px; no hover-dependent info; no horizontal scroll.

## 14. Accessibility (non-negotiable)
WCAG 2.2 AA target. Semantic landmarks, one H1/page, visible focus, keyboard-operable timeline/mode controls (sliders with labels and values), `aria-live` off for decorative animation, alt text meaningful or empty, captions for any video, no information in colour alone, forms with associated labels, 200% zoom without loss.

## 15. Acceptable vs unacceptable
| Acceptable | Unacceptable |
|---|---|
| Sparse linework that explains first-person capture | Generic gradient hero + three feature cards |
| Mono figure labels, margin notes | Glassmorphism, neon glow, floating blobs |
| One WebGL scene with static twin | Permanent 60fps particles behind text |
| Honest placeholder labelled "Illustrative" | Stock logos / "Trusted by" with no customers |
| "GetRawData is a sole proprietorship registered in India" | "Partnered with leading manufacturers" |
| Stock-looking worker photos | Any identifiable worker/factory image without release |

## Approved field notebook edition, 24 November 2026

Use the supplied G/arrow lockup without its tagline. Horizontal, symbol, light and dark SVGs are in public/brand, with a separately tested small favicon. The page grid, editorial type and paper/ink tokens continue to govern the layout. The hero uses the same figure frame for the operator, geometry study and rig plates. The dark teal ‘Follow one action’ note sits beneath the sketch and points to the sample annotation link. Its arrow draws once when the note comes into view. The caption leader draws on plate selection. Both strokes render fully drawn for reduced motion. Geographic highlighting and a written label both identify West Bengal inside India.
