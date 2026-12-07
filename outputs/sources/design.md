# GetRawData · Mobile field notebook

Design reference for a separate React Native, Expo and TypeScript application, including its web/PWA surface. Extracted 25 November 2026 from the published GetRawData site and source revision `edc333fd0753a1e20702f1d632de3c2c7a51bb23`. **Website** denotes shipped behaviour or an explicitly identified design-document value. **Mobile proposal** denotes a translation or a new application decision. Web sizes below are CSS pixels, with rem conversions at a 16 px root. Mobile dimensions are logical units.

## 1. Identity and editorial direction

**Website.** GetRawData documents first-person industrial work for AI and robotics, starting in West Bengal. The identity resembles a technical field notebook. Warm paper carries dark teal diagrams, graphite prose, measured rules and numbered figures. The most recognisable composition is an observed action framed as a study, with a caption naming the task. A geographic label, a lens, a collar on a shaft or a caliper provides specificity. The editorial voice distinguishes proposed fieldwork, illustrative studies and real evidence. Preserve that distinction wherever a record might be mistaken for collected footage.

**Mobile proposal.** Let the task determine the screen. A browse screen needs a legible index. A study screen needs one large figure, a precise title and its annotations. A form needs clearly labelled fields. Reserve the large serif and paper-and-ink plate for the moments when someone reads or studies something. Use the same quiet rules and type families on dense work screens. Keep marketing CTAs, long hero compositions and full website footers on the website.

## 2. Colour and contrast

**Website.** The first eleven entries below are literal root tokens. The next four are opaque sRGB mixes resolved to the nearest 8-bit HEX channel for native rendering. Mix order and percentages are part of the specification.

| CSS token | HEX | Role |
|---|---|---|
| paper | #F4EFE4 | Main canvas, light text on deep teal |
| paper-shade | #EAE3D2 | Pressed/hover surface and disabled button fill |
| paper-edge | #D9D0BA | Paper edge and hard offset shadow |
| ink-teal | #0F4C4A | Headings, links, positive actions, figure labels |
| ink-teal-deep | #0A3433 | Dark information panel, footer, primary hover |
| ink-teal-soft | #5E8F8B | Field baseline, corner ticks, secondary linework |
| graphite | #3A3D3F | Body copy and default desktop navigation |
| charcoal | #1D2021 | Entered values and precision text |
| sepia | #8A6B47 | Design-document annotation accent |
| blueprint | #1F3A5F | Reserved illustration-mode ink in design documentation |
| redline | #A8482C | Focus outline and short editorial correction/rule accent |
| line | #BDC8BF | 24% ink-teal + 76% paper. Quiet separators and frame |
| light | #F7F3EC | 72% paper + 28% white. Fields, figure card, primary label |
| band | #F1EBDE | 35% paper-shade + 65% paper. Figure header and section wash |
| muted | #565858 | 85% graphite + 15% paper. Supporting text and metadata |

Additional literals have narrower roles. Footer metadata uses **#C4D5C9** and its colophon rule uses **#708D83**. The light-background brand uses a secondary **#356C60** stroke. The reversed mark uses **#B9D4C6** with paper. Technical SVG assets have their own drawing palette, including **#225552** outlines, **#537A72** hatching, **#F5F0E4** fills and **#806F55** leaders. Preserve those values inside supplied assets.

**Mobile proposal.** Default to paper even when the device uses a dark theme unless a full alternate theme is deliberately designed and tested. A deep-teal inset panel is an existing brand treatment. Blueprint is an illustration choice, not an app-wide theme. Use ink or graphite for small essential text, and muted for helper text. Use redline plus explicit text for validation. Check actual composited contrast on grain, gradients and disabled/selected surfaces. Quiet separators do not substitute for an accessible focus or selected indicator.

## 3. Typography

**Website.** The actual self-hosted Latin faces are Instrument Serif Regular and Italic (400), Instrument Sans Regular (400) and SemiBold (600), and IBM Plex Mono Regular (400). Serif fallbacks are Georgia and serif, sans fallbacks Arial and sans-serif, and technical labels fall back to monospace. The project includes font licence notices. The callout requests italic mono in CSS although a separate italic mono file is not imported.

| Role | Website construction |
|---|---|
| Home H1 | Instrument Serif 400, teal. Base clamp(4.75rem, 7.1vw, 6.6rem), line height .97, tracking −.038em. Editorial italic emphasis. At ≤700 px the hero uses clamp(4.2rem, 13.8vw, 5.5rem). |
| Interior H1 | Serif, clamp(3.55rem, 6.2vw, 6rem), maximum 20ch. At ≤700 px, 3.6rem. |
| Section H2 | Serif 400, clamp(2.8rem, 4.1vw, 4.2rem), line height 1.05, tracking −.032em. Industry card headings are 2.1rem. |
| H3 | Sans 600, 20.48 px, line height 1.35, tracking −.025em, teal. |
| Reading text | Sans 400, 17.2 px / 27.52 px. Paragraphs ≤68ch. Hero introduction ≤43ch. Process descriptions 16 px. |
| Plate title | Sans 600, 17.6 px, tracking −.025em. Supporting plate caption 13.28 px at ≤900 px. |
| Metadata | IBM Plex Mono 400. Section labels 12.48 px, figure counter 11.04 px, process counter 10.88 px, breadcrumb 12.8 px. |
| Controls | Button 14.88 px / 1.35, weight 600. Field label 15.04 px / 600, value 16 px / 400, optional hint 13.76 px / 400. |

**Mobile proposal.** Use a 36/40 serif screen title and a 28/32 serif section title. Keep list titles sans 18/24 semibold, body 17/27 and technical metadata 13/18. These are mobile choices. In the live phone hero at 390 px, H1 actually computes to 67.2/65.18 px, which consumes too much space in a working screen. In RN, lineHeight and letterSpacing are absolute values. Map each bundled face to its own family alias, including the semibold face. Allow system font scaling, multi-line titles and growing rows. Test fallback glyphs for the scripts the app actually supports.

## 4. Marks, surfaces and drawing grammar

**Website logo.** The supplied horizontal lockup combines a sketched G/arrow mark with outlined lettering and omits the tagline. Its SVG viewBox is 259 × 50. The header renders it at 152 px wide on desktop and 132 px at ≤700 px. The footer uses the reversed lockup at 190 px. Preserve the native aspect ratio. The 50 × 50 symbol is suitable for the small standalone mark. The generic icon set also has a historical “logo” glyph. The actual header uses the branded SVG.

Original assets can be retrieved independently of the repository. [Horizontal lockup](https://getrawdata-fieldbook.talentedwaxwing5.chatgpt.site/brand/getrawdata-horizontal.svg) · [Reversed lockup](https://getrawdata-fieldbook.talentedwaxwing5.chatgpt.site/brand/getrawdata-dark.svg) · [Symbol](https://getrawdata-fieldbook.talentedwaxwing5.chatgpt.site/brand/getrawdata-symbol.svg)

Exact symbol artwork:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50" role="img" aria-label="GetRawData"><g fill="none" stroke="#0f4c4a" stroke-linejoin="round" stroke-linecap="round"><path stroke-width="3.3" d="M39 11 27 5Q25 4 22 6L6 16 5 35 23 46 34 40V30"/><path stroke-width=".85" d="m38 13-13-7L8 17l-.7 17L23 43m-13-9 8 5m-9-9 5 3"/><path stroke="#356c60" stroke-width="2.8" d="m20 23 14-.8-.3-7.1L46 25 34 35l.4-7.5-14 .4Z"/><path stroke="#356c60" stroke-width=".95" d="m23 26 3-3m2 4 4-4m4 4 4-4"/></g></svg>
```

**Website figure recipe, back to front**

1. Set the overall canvas to paper. Tile the 256 × 256 grain texture at 4% opacity. On the site it is a fixed, non-interactive pseudo-element; text and controls remain selectable. [Original grain tile](https://getrawdata-fieldbook.talentedwaxwing5.chatgpt.site/grain.png)
2. Use a square-corner light figure frame, 1 px line border, shadow (3, 4) with zero blur in paper-edge at 45% opacity. Use band for the ruled figure header. Header and caption padding is 12 vertical, 20 horizontal; phone horizontal padding is 12.
3. The drawing well has a 145° linear wash from light to paper at 58% to band. Above it tile a 14 × 14 radial dot grid. Dot ink is teal at 18% opacity through radius .65 px, fading to transparent at .8 px.
4. Contain the illustration inside a 640:420 well. The operator and ironing GIFs are 640 × 360 with transparent backgrounds, 30 frames over 3 seconds each, looping continuously. Preserve the action, tool grip and fixed-camera composition. Use their corresponding transparent stills for reduced motion. Figures 02 and 04 are inline technical SVGs. Ink drawings use curved contours, cross-hatched facets, leader endpoints and sparse mono labels.
5. Draw two L-shaped registration marks, upper left and lower right. Inset 13 px, arms 8 × 1 and 1 × 8 px in soft teal. Above the drawing, the 13 px square reticle has a 1 px teal outline and solid centre inset 3 px. Below, retain a top rule, caption and a pair of adjacent arrow buttons.

**Website icons.** Single-colour 24 × 24 SVG viewBox, default rendered size 24, no fill, currentColor stroke 1.5, round caps and joins. Process icons are a camera, annotated sheet and pencil, sheet with magnifier, and a package, rendered at 29 px. Industry rows use a 25 px leading icon and 15 px trailing chevron. Pager chevrons are 17 px. Reconstruct a right arrow as M9 5l7 7-7 7 and mirror for left. Keep functional glyphs legible at actual display size.

**Mobile proposal.** Implement a reusable FigurePlate with a fixed aspect ratio and a separate caption row. Use a repeated, non-interactive texture or precomposed background for the grid and wash. Use transparent ink assets so the same background works on native and web. Put a 1 px separator above the caption and keep the pager in its own non-shrinking row when text wraps. For hard elevation, place a flat offset backing rectangle behind the figure. Use a quiet symbol in compact navigation and the full lockup on the library landing screen. A proposed minimum clear space of one-quarter symbol height separates branding from actions.

## 5. Layout, components and state

| Element | Website | Mobile proposal |
|---|---|---|
| Rhythm | Design notes specify a 4 px base, with 4, 8, 12, 16, 24, 32, 48, 64, 96 and 128 steps. Implementation also uses 20 and 28. Desktop content max 1200, with 50 px side gutters, then 32 at ≤1050 and 20 at ≤700. | Start at 20 side padding, 8 between related controls, 16 between fields, 24 between groups, 32 before a major section. Respect safe-area insets in addition to content padding. |
| Primary action | Teal fill, light label, 1 px teal border, minimum height 48, padding 8 × 20 (vertical × horizontal), gap 8. Header CTA min 44. Hover deepens to deep teal and underlines; press shifts 1 px down. | One prominent commit action per task. Use 48 minimum, allow wrapping, provide pressed and disabled styles. |
| Secondary action | Transparent fill, 1 px teal outline and teal text; hover paper-shade. On dark panels the paper button is paper with teal type. | Keep secondary and cancel actions identifiable beside the primary. Use equal emphasis where choices require equal treatment, e.g. privacy preferences. |
| Geometry | Final button and icon-button radius is **7 px**. Earlier design notes and base CSS specify 2 px. Inputs and figure/card borders remain square. | Apply 7 to interactive buttons only. Preserve square frame corners. |
| Icon action and link | 44 × 44 outlined icon button, line border, soft paper-shade hover. Pager gap 8. Text links have 1.5 px underline, 4 px offset. | 48 × 48 touch target where space permits. Glyph can remain 17–24. Preserve underlines in running copy. |
| Card / index | Industry cards have a 1 px line border and 24 px padding. Process panels share a border and dividing rules. Ruled industry links have min-height 69, 16 gap, trailing chevron. | Use ruled rows for a long collection. Reserve the shadow for the featured plate. Cards have one heading, metadata when needed and a clear activation target. |
| Form | Persistent teal label, 8 gap to input, 16 bottom label margin. Light surface, 1 px soft-teal bottom border, zero radius, 46 min height, 8 × 12 padding. Select reserves 36 right padding; chevron 12 from edge. | Stack fields on phone. Use email keyboard where applicable. Expand multiline values, keep optional markers visible, associate validation with its field. Keep a draft intact on errors. |
| Consent / disclosure | Checkbox 19 × 19 with 44 minimum row height, 8 gap. Details summary 48 minimum with thin top/bottom rules. Delivery status uses announced text. Disabled CTA is muted on paper-shade with line border. | Make the whole labelled row actionable. Expose checked/expanded/busy state semantically. Persist preferences only after a choice. |
| Selection | Map uses hatched geographic highlighting, labelled locations and a radio selector linked to a written note. Selected privacy button gets an inset 1 px teal rule. | Pair selection colour with an indicator and text. Provide a list equivalent for map points. |
| Precision controls | The shaft/collar model exposes rotation in degrees and travel in percent, with labels and a static view. | Give sliders explicit units, accessible increment/decrement actions and a readable value. |

## 6. Navigation and screen composition

**Website.** Sticky paper header, 1 px bottom rule, height 76 px on desktop and 64 px at ≤700. Desktop links give way to a menu at ≤900. The mobile dialog fills the viewport, has 20 × 24 padding, named close control, 44 px link rows, scroll locking and focus restoration. Current links are underlined. At ≤460 the top CTA shortens to “Enquire”, at ≤370 it is hidden from the header. The footer uses deep teal with light lettering and groups exploration separately from policies. Breadcrumbs and page introductions orient readers on interior routes.

**Mobile proposal.** Use a stack for Library → Study → Annotation detail. Keep a short title, Back control and at most one contextual action in the app bar. Add labelled bottom tabs only when the product has multiple durable destinations, e.g. Library and Saved. Use the native back action on mobile and browser history/deep links on web. Put secondary destinations in a menu or settings screen. Preserve scroll position and selection on return.

| Proposed screen | Composition and interaction |
|---|---|
| Library | Paper canvas, small wordmark, serif “Studies”, then a ruled index. Each row has a study name, optional figure number in mono and one chevron. Render useful empty-state text in the same list region. |
| Study | Compact back bar, figure plate, descriptive caption, previous/next actions, then annotation detail. Swiping can supplement buttons. Announce the active figure and keep caption navigation available while motion assets load. |
| Annotation | Sans action title, mono time range and ruled object/action/value rows. Keep observations grouped by time; reserve a diagram for an actual spatial relationship. |
| Enquiry or edit | One column, grouped fields, optional details under disclosure. Place the submit action above the safe-area inset and keyboard. Report offline, saved locally, sending and delivered using distinct plain-language labels if the application supports those states. |
| Wide / landscape | Retain a narrow reading column. When list and detail are both comfortable, introduce a two-pane layout with the same row selection and figure caption. Use available space and font scaling to decide when to split. |

## 7. Motion and accessibility

**Website motion inventory**

| Trigger | Shipped motion |
|---|---|
| Button hover / press | Background and colour transition 180 ms. Press offset +1 px vertically. |
| Drawing appears | Image fades from .4 and rises from +3 px over 450 ms ease-out. Corner marks use 650 ms. |
| Callout first enters view | “Follow one action” SVG leader draws once over 580 ms; cubic Bézier (.2, .7, .2, 1). Completed mark is present in markup. |
| Manual figure change | Caption leader uses a normalised path length of 1, dash offset 1→0, 250 ms outQuad. |
| Lens / dial | 1.9 s ease-in-out, two cycles. Lens scales to .72 around (71,24); caliper needle rotates 68° around (115,−12) in local SVG coordinates. Peak held from 50% to 65%. |
| Process / industry icon | 400 ms ease-out on interaction and first visibility. At 40% translate up 3 px and rotate −7°; at 75% up 1 px and +3°; return to rest. |
| Operator / ironing | Original three-second action loops, transparent GIFs; reduced-motion sources are static WebP frames. |
| Footer enters view | Colophon translates from +6 px to rest in 260 ms outQuad, once. |

**Website accessibility.** Semantic headings, labelled illustration navigation, descriptive alternatives, skip link, visible keyboard focus and polite status updates. The actual focus outline is 2 px redline, offset 3 px. Global reduced-motion CSS suppresses transitions, animations and smooth scrolling. Scripted drawing checks the motion preference; the GIF picture sources select stills. Core figure navigation operates independently of optional animation modules.

**Mobile proposal.** Honour system Reduce Motion at launch and on change. On web use prefers-reduced-motion; on native read and subscribe to the platform setting. Render stills immediately while the preference resolves. Offer pause/play for continuous action loops, pause offscreen/background playback, and keep selection, content and feedback available with animation disabled. Give icons accessible names such as “Next illustration”; expose figure position and title as a single announcement. Hide decorative grain, leaders and corner ticks from assistive technology and hit testing. Maintain reading order and focus when swapping artwork. Test text enlargement, keyboard navigation, screen readers and large touch targets. Aim for 4.5:1 normal-text contrast, 3:1 large text and 3:1 essential control boundaries. Check text over the actual texture rather than relying solely on palette swatches.

## 8. Reusable TypeScript tokens

The following is reference data for React Native styles. The source values are grouped under `web`. The `app` object contains proposed aliases, native logical dimensions and absolute line heights. Register font assets under these aliases before applying the text styles. Use the licensed font files for each target platform and preserve licence notices. Avoid applying a second synthetic weight to an explicitly registered semibold face.

```ts
export const color = {
  paper: '#F4EFE4', paperShade: '#EAE3D2', paperEdge: '#D9D0BA',
  ink: '#0F4C4A', inkDeep: '#0A3433', inkSoft: '#5E8F8B',
  graphite: '#3A3D3F', charcoal: '#1D2021', sepia: '#8A6B47',
  blueprint: '#1F3A5F', redline: '#A8482C', line: '#BDC8BF',
  light: '#F7F3EC', band: '#F1EBDE', muted: '#565858',
  logoSecondary: '#356C60', logoReverseSecondary: '#B9D4C6',
  footerMeta: '#C4D5C9', footerRule: '#708D83',
} as const;

export const web = {
  space: [4, 8, 12, 16, 20, 24, 28, 32, 48, 64, 96, 128],
  radius: { control: 7, field: 0, plate: 0 },
  border: { rule: 1, focus: 2, focusOffset: 3 },
  size: { buttonMin: 48, iconTarget: 44, fieldMin: 46, icon: 24 },
  plate: { aspect: 640 / 420, dotStep: 14, dotRadius: 0.65,
    dotFadeEdge: 0.8, dotInk: 'rgba(15,76,74,0.18)',
    grainOpacity: 0.04, cornerInset: 13, cornerArm: 8, cornerStroke: 1,
    shadowX: 3, shadowY: 4, shadowBlur: 0, shadow: 'rgba(217,208,186,0.45)',
    washDegrees: 145, washStops: [0, 0.58, 1] },
  motionMs: { button: 180, caption: 250, footer: 260, icon: 400,
    image: 450, callout: 580, corners: 650, instrument: 1900, gif: 3000 },
} as const;

export const face = {
  display: 'InstrumentSerif-Regular', emphasis: 'InstrumentSerif-Italic',
  text: 'InstrumentSans-Regular', strong: 'InstrumentSans-SemiBold',
  technical: 'IBMPlexMono-Regular',
} as const;

export const app = {
  surface: { canvas: color.paper, raised: color.light, strip: color.band },
  text: { heading: color.ink, body: color.graphite, hint: color.muted,
    input: color.charcoal, inverse: color.paper },
  action: { primary: color.ink, pressed: color.inkDeep,
    disabledFill: color.paperShade, focus: color.redline },
  inset: 20, sectionGap: 32, touchMin: 48,
  type: {
    title: { fontFamily: face.display, fontSize: 36, lineHeight: 40, letterSpacing: -1 },
    section: { fontFamily: face.display, fontSize: 28, lineHeight: 32, letterSpacing: -0.7 },
    rowTitle: { fontFamily: face.strong, fontSize: 18, lineHeight: 24 },
    body: { fontFamily: face.text, fontSize: 17, lineHeight: 27 },
    button: { fontFamily: face.strong, fontSize: 15, lineHeight: 20 },
    field: { fontFamily: face.text, fontSize: 16, lineHeight: 24 },
    meta: { fontFamily: face.technical, fontSize: 13, lineHeight: 18 },
  },
} as const;
```

## 9. Acceptance checks for the mobile design

- At phone width the first useful record or task is visible without a marketing introduction. A large-text user can read the full caption and reach both navigation controls.
- The full plate keeps its aspect, uninterrupted ink lines and two registration marks. Light ink is legible over the wash. Grain never intercepts touches or hides small lettering.
- A user can identify a selected row, focused control or invalid field through text, shape or outline as well as colour.
- The sample remains understandable with animations disabled, the network offline or high-resolution artwork still loading. Status text accurately reflects the application’s real capabilities.
- Compare phone, tablet and desktop web against the same colour, font and asset tokens. Verify the wordmark’s proportions, square drawing frame, 7-unit button radius and one-pixel rules before tuning screen-specific layout.

**Inspection record.** Read-only review covered global styles and breakpoints, the base layout and font imports, the homepage, icon paths, capture studies, motion handlers, enquiry and preference controls, geographic map and assembly model, brand SVGs, grain and illustration assets, project design notes and working memory. Live Chromium samples at 390 and 1440 px confirmed a 64/76 px header, 132/152 px wordmark and 7 px button radius. The earlier design draft gives useful art direction; the shipped cascade supplies the component measurements above. [Live GetRawData site](https://getrawdata-fieldbook.talentedwaxwing5.chatgpt.site/)
