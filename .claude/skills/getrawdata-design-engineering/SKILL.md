---
name: getrawdata-design-engineering
description: Quality-control workflow for ALL GetRawData website work (features, redesigns, edits, bug fixes). Reads project docs, runs Hallmark and Taste Skill design checks, challenges the request, implements, validates at 390/768/1024/1440, and updates docs/memory.md. Use before any change to the site.
---

# GetRawData design-engineering workflow

Follow in order. Do not skip steps. Never claim a check passed unless it was actually run; say "not run" and why.

## 1. Read context
Read `docs/architecture.md`, `docs/design.md`, `docs/schema.md`, `docs/features.md`, `docs/memory.md`, then the code relevant to the request. `design.md` is the locked design source.

## 2. Activate design skills
Use `hallmark` (floor/reflex/finish gates, `sloplint --render`, fresh-context review) and `design-taste-frontend` (art direction, tokens, real-browser consistency check) **in custom/locked mode against design.md** — do not let them deal a new theme, palette or font pairing, and do not let them replace existing pages (redesign/audit only when named). If a skill is not installed or its browser prerequisites (Chrome, puppeteer-core, Node version) are missing, report it.
Ask: fits brand? generic AI patterns? tokens followed? typography/spacing consistent? animation justified? responsive?
Note: Taste Skill restricts shaders to tech/software pages — GetRawData qualifies as tech; still obey the WebGL budget in architecture.md.

## 3. Challenge the request
List technical risks, design inconsistencies, performance, accessibility, unnecessary complexity, architecture conflicts. If harmful, say so and propose better. Do not silently change business functionality.

## 4. Plan
Short plan: files to create/modify, dependencies, risks, validation. Explain significant architectural changes **before** implementing.

## 5. Implement
Modular, tokenised, responsive, accessible, lazy-loaded, reduced-motion aware, WebGL fallback, no needless dependencies, **no business claims** unless listed in `schema.md` `claims_allowed` with evidence. Never add real worker/factory imagery without a recorded release. Label data `real | demo | placeholder`.

## 6. Validate
Run build, type-check, link check, console-error check, axe/accessibility, and screenshots at **1440, 1024, 768, 390**. Run Hallmark lint/review and Taste consistency/perf checks where supported. Test keyboard use, reduced-motion, and WebGL-off fallback for any interactive/3D change. Record what was and wasn't run.

## 7. Update memory (mandatory)
Update `docs/memory.md` (≤ 500 words, prune stale lines). Update architecture/design/schema/features when decisions change.

## 8. Report
What changed · files modified · features done · tests run (and not run) · remaining issues · memory updated · recommended next task.
