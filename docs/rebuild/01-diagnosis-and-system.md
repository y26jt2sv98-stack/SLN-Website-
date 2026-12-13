# SLN website: diagnosis and visual system

Written 2026-12-13 after a full audit of all six built pages (desktop screens at 1440×900 and full mobile pages at 390), the three briefs, the decision register and the code. This document governs the rebuild. It is binding on every agent and every later edit.

## Alex's direction (2026-12-13)

- Home and Project 2030 are approved. Branches is almost there.
- Community, Advocacy and Technology are well below the standard: "inconsistent", "not coherent", "not a consistent identity", "disjunct". The Community opener photo is good, but the rest of the page doesn't follow its direction.
- Home works because of its **layout**, but even Home lacks a distinct SLN visual style.
- Project 2030 "feels the most distinctly SLN" and that has to be reflected throughout.
- Project 2030's "However big we get, this doesn't change." section: the flat logo formation (the SLN mark drawn in dots) must be replaced with a visual closer to the 3D style of the page's opening (the dotted 2030 and the dotted globe).
- "Life is richer when we share it.": never use `community/pier.webp` there again (D92).
- Earlier (D89): "i dont like those ai made visuals apart from when they look like the project 2030 ones".

## Why it feels disjointed: the causes

### 1. The design system exists on paper but no page uses it
`global.css` defines a full type scale (`--t-hero`, `--t-h1`, `--t-h2`, `--t-h3`, `--t-num`, `--t-lead`, `--t-body`, `--t-meta`). The pages use those tokens **0 to 2 times each**. Every page sets its own sizes instead:

| Page | Lines of page-only CSS | Distinct font sizes | Hard-coded hex colours | Hard-coded rgba colours |
|---|---|---|---|---|
| Home | 204 | 25 | 6 | 11 |
| Project 2030 | 77 | 23 | 11 | 2 |
| Branches | 176 | 38 | 8 | 7 |
| Community | 117 | 22 | 15 | 10 |
| Advocacy | 207 | 32 | 25 | 22 |
| Technology | 202 | 25 | 22 | 7 |

So the same "section headline" is a different size, weight, tracking and colour on every page. Your eye reads that as different authors, even when you can't name the difference. Brief 03 §24 step 6, "establish the reusable editorial and interface system", was skipped: pages were built one at a time, each inventing its own parts.

### 2. Only Project 2030 has a visual language of its own
What makes Project 2030 unmistakably SLN is **the dot**:
- The SLN mark is a dot and a stroke. On Project 2030, dots *are* the identity: "2030" is set in dots, the dots become the world, and the world becomes the network.
- Every dot means something: grey = the world, **SLN blue = where young people are acting**. Blue spreading = SLN growing. That's a visual idea with a meaning, not decoration.
- It's fine-grained, dense, three-dimensional (a sphere, depth and perspective), slow and tied to scroll, on a calm light ground, with large precise numerals.

Outside Project 2030 there are **at least seven competing visual languages**, often on one page:
1. Full-bleed stock photo under a dark tint, centred white headline, two pill buttons (the opener of Branches, Community, Advocacy and Technology, plus several mid-page sections).
2. Dark-room video panels with "Sound on" pills.
3. AI-style 3D renders: the agent characters, the Ori orb, the glossy app icon, the padlock and key objects.
4. Mock objects: the proof-corrections sheet, the research-paper cover, the magazine spread.
5. Flat 2D dot doodles (Advocacy's four clusters, Branches' scattered field): a weak, flat imitation of Project 2030.
6. Icon-in-a-blue-circle grids (Branches' "The people").
7. Dark numbered card rows. The same four-step dark card row appears twice on Branches, once on Community and twice on Advocacy, as filler.

Each section picked whichever language suited it in isolation, so no page reads as one thing.

### 3. The light/dark rhythm has no meaning
Project 2030 is one continuous light space. Other pages flip between white, grey and black up to six or seven times (Branches flips white → black → grey → white → black → white → black → black). Each flip is a hard scene change, which is a big part of the "disjunct" feeling.

### 4. Photography isn't directed as a set
Photos come from mixed stock sources with different grades, are often darkened under tints, and sit in rounded cards one moment and full-bleed the next. Several break brief 03 §11 (people pointing at laptops, posed group shots, a generic office). There's no rule for when a photo is the hero and when it's evidence.

### 5. Sections were changed reactively, not as a page
The register shows the same slots being swapped several times in a day (Community's "Life is richer" photo three times; the second section's visual three times). Each swap was checked as a section, never against the whole page or the other pages.

### Why Home works, and what it still lacks
Home works because each screen has one idea, sections fit one screen, there's a steady grid and the narrative order is clear. It lacks the dot language: apart from the night map, its visuals are generic photographs any organisation could use.

### 6. Far too many colours (Alex, 2026-12-13: "the key i think is that excessively broad use of colours. we need one colour direction and palette")
The site uses **80 different hex colours and 44 different rgba values**: six different blacks (#000, #111, #0b0b10, #040406, #161617, #1d1d1f), six different blues (#1f1fe8, #5b7bff, #4361e6, #8c8cff, #95b2fa, a navy #17294f), and about 25 greys and off-whites, some cool and some warm (#f0f0ee, #e9e2dc, #fdfdfb…). On top of that, the photos bring every hue (red sweaters, green forests, orange stage light, purple event light) and the Technology agents add a navy-violet gradient. Project 2030 feels so clearly SLN largely because it uses only **one cool grey family plus one blue**.

## The SLN visual system

### Principle
**People are the subject; the dot is the signature.** Photography shows the human truth (who and what). The dot field shows the scale and the network (how many, where, how they connect). Every page uses both, in that relationship, and nothing else.

### A. The dot language (the signature)
- One engine (`scripts/dots.ts`, extended) draws every dot visual on the site, in the Project 2030 look: fine dots, dense, 3D where it helps (sphere, volume, perspective, depth falloff), slow idle drift, state tied to scroll and reversible.
- **Colour has meaning.** Grey dots (`--dot`) = the world, people not yet involved. SLN blue (`--blue`) = SLN, young people acting. Never blue for decoration.
- Ground: light (`--paper` or white). A dark variant is allowed only inside a dark section that already exists for film (see C).
- Each dot visual must express a **fact or idea of that page** (Branches: where branches are; Community: people finding each other, clusters joining; Advocacy: many voices aligning into one case; Technology: structure being built, many small parts making one system). If a dot scene can't be explained in a sentence, cut it.
- 1–2 dot moments per page, never more. The page's main dot moment is its signature section.
- Reduced motion: show the final state, static.
- Banned: flat doodle clusters, random scattered fields with no meaning, glowing halos, neon, gradient orbs.

### B. Photography
- Documentary, natural colour, warm, candid. Young people doing things together.
- No blanket dark tints. Where white text sits on a photo, use a local gradient only where the text is, and choose photos with a calm area for the text.
- Two uses only:
  - **Hero frame**: full-bleed or a wide editorial frame (no card), one per page, at most two.
  - **Evidence**: images inside repeated entities (branch, event, person), all at one consistent ratio and radius per rail.
- Never: AI-generated people, 3D renders presented as objects or products, mock printed objects, icon art.
- Banned list (see D) overrides any photo choice.

### C. Ground and rhythm
- Pages are **predominantly light**: white and `--paper`.
- Black is used for exactly two things: (1) film, and (2) at most one closing statement per page. The Community Earth opener is allowed because it's photographic space, not a dark UI section.
- At most **three tonal changes per page**, top to bottom. Adjacent sections share a ground unless the change marks a new chapter.

### D. Banned on every page except where noted
Icon circles and generic icons; dark numbered card rows (the "1 2 3 4" step cards); AI 3D characters, orbs, glossy app icons and rendered objects; mock paper or print objects; two equal pill buttons in every section; section labels above every headline (allowed once per page at most); bordered or rounded panels around text; stat dashboards; "Sound on" video cards used as decoration; tinted full-bleed photo with a centred headline and two buttons as the default opener.

Where real product content exists (the SLN agents, Ori, the app), show it plainly and precisely (Linear and Apple product presentation), not as glossy renders. Decided (Alex 2026-12-13): the agent renders and the Ori orb are replaced with dot-style representations. Advocacy's mock print objects are removed.

### Colour direction: ONE palette (overrides everything else on colour)
**Direction: Project 2030's palette.** Cool, light, neutral greys plus a single SLN blue. Blue is the only hue on the site. Every colour on every page comes from this list; nothing else is allowed in CSS, SVG or canvas.

| Token | Value | Use |
|---|---|---|
| `--white` | #FFFFFF | Main ground |
| `--paper` | #F5F5F7 | Quiet ground (P2030's ground) |
| `--line` | #DCDCE1 | Hairlines |
| `--dot-2` | #C9C9D4 | Faint dots, far depth |
| `--dot` | #A4A4B4 | Grey dots: the world |
| `--muted` | #6E6E75 | Metadata |
| `--ink-2` | #424248 | Secondary text |
| `--ink` | #0B0B10 | Text, and the only black (also the film/night ground: no other blacks) |
| `--blue` | #1F1FE8 | SLN blue: primary buttons, active dots, links, the single accent |
| `--blue-hover` | #1414C4 | Hover/pressed only |
| `--blue-tint` | #E8E8FD | The only light blue: selected/hover surfaces, rare |
| `--on-night` | #F5F5F7 | Text on ink |
| `--on-night-2` | #A1A1AA | Secondary text on ink |

Rules:
- One blue. No lighter or violet blues for "glow", no navy, no gradients between hues. A dot scene's depth falloff is done with opacity, not new colours.
- One black (`--ink`). No #000, #111 or #1d1d1f.
- Greys are cool only (the list above). No warm off-whites.
- Translucency only as `--ink` or `--white` at an opacity (for text protection on photos and the header). Defined once in `global.css` as `--scrim` and `--glass`; pages don't write rgba.
- Blue is rare: at most one blue element per screen besides dots (usually the primary button). If everything is blue, nothing is SLN.

**Photography is part of the palette.** Every photo gets the same grade, applied once through a shared image pipeline (`tools/grade-photos.mjs`, using sharp, writing graded copies to `src/assets/photos-graded/`), not with CSS filters:
- Neutral to slightly cool white balance and moderately lowered saturation (about −25 to −35%), with strong reds, oranges, greens and purples pulled further towards neutral, skin tones protected and natural.
- Contrast and black point matched to `--ink`; no crushed blacks or lifted grey haze.
- Result: photos sit inside the grey-and-blue world instead of fighting it, while staying warm and human (brief 03 §11: no blanket blue filter, no default monochrome).
- When choosing photos, prefer ones whose clothing and backgrounds are already neutral; avoid dominant saturated colour fields.

### E. Typography (tokens only)
Pages may **not** set `font-size`, `letter-spacing`, `line-height` or `font-weight` literals for text. They use these classes and tokens, defined in `global.css`:

| Role | Token / class | Desktop | Mobile |
|---|---|---|---|
| Display (opener, one per page) | `.t-display` / `--t-hero` | 104 | 48 |
| Page and chapter titles | `.t-h1` / `--t-h1` | 84 | 42 |
| Section headlines | `.t-h2` / `--t-h2` | 64 | 36 |
| Subsection | `.t-h3` / `--t-h3` | 34 | 24 |
| Big numerals (P2030 style) | `.t-num` / `--t-num` | 120 | 56 |
| Lead paragraph | `.t-lead` / `--t-lead` | 24 | 19 |
| Body | `.t-body` / `--t-body` | 17 | 17 |
| Meta and labels | `.t-meta` / `--t-meta` | 14 | 14 |

- Headline weight 600, tracking -0.035em to -0.045em by size (set in the class, not per page). The "two-tone" headline (black statement, grey continuation) is one class, `.t-two`, used at most twice per page.
- Numerals are always Project 2030 style: `.t-num`, tight, with the label beneath in `.t-h3` weight 500.

### F. Colour (tokens only)
Pages, components and scripts may **not** contain hex or rgb literals except in `global.css` (and the dot engine, which reads the tokens from CSS at runtime). Only the palette tokens above exist; `--night` becomes an alias of `--ink`.

### G. Section vocabulary (shared components)
Pages are composed from shared components in `src/components/sections/`. A page may not define its own section layout CSS; it passes content and options. New shapes are added to the library (and its pattern page) first, never inside a page.

| Component | Use |
|---|---|
| `Opener` | Page opener: photo (full-bleed, local text gradient) **or** dot scene; display headline, one line, one primary action (secondary as a text link). |
| `Statement` | One big statement on light ground, P2030 style, optional `.t-two` continuation, optional one-line support. |
| `DotMoment` | A dot scene with text, split (text left, scene right) or stacked (scene full-width, text over a calm area). The signature section. |
| `Numbers` | One to four big numerals in a row, or a scroll sequence, P2030 style, with a clear label: "Today" versus "2030 target". |
| `Frame` | A full-bleed or wide editorial photo with text in a safe area. |
| `Split` | Photo and text side by side, editorial (no card), image left or right. |
| `Rail` | Repeated entities (branches, events, people, publications): consistent cards, one ratio, horizontal on mobile. |
| `List` | Ruled rows (title, one line, optional meta), replacing every icon grid and numbered card row. |
| `Message` | The existing leader message (keep). |
| `Close` | The page's closing invitation: one headline, one primary action. Light by default; dark allowed once per page. |

Spacing: every section uses `--sec` vertical padding and `.wrap` width. No per-page padding.

### H. Buttons
One primary per composition (blue, solid). A secondary is a text link, or an outline only in the Opener. The black button is used only on Project 2030 (keep as is).

### I. Motion
Reveals once per section (not per element). Dot scenes are scroll-tied and reversible. Timings as in brief 03 §14. Nothing essential hidden behind animation.

## Acceptance checks (automated: `npm run check:design`)
1. No `font-size`, `letter-spacing`, `line-height` or `font-weight` literals in `src/pages/*.astro` (allowed in components and `global.css`).
2. No hex, `rgb(` or `rgba(` literals anywhere outside `global.css` (pages, components, scripts); and `global.css` defines only the palette tokens. Report the site-wide count of distinct colours (target: 13 tokens).
7. Every photo used comes from `src/assets/photos-graded/`.
3. Every page imports at least one `sections/` component, and at least one `DotMoment` or `Dots`.
4. Tonal changes per page ≤ 3 (counted from the section `ground` props).
5. No banned components or classes (`icon-circle`, `step-card`, numbered dark cards) and no banned assets (`community/pier.webp` in the Community "Life is richer" section).
6. Images: every `<Picture>` has `widths` whose largest is ≤ 2400, and quality ≤ 80, except the one opener per page.

## Human review checks (every page, before sign-off)
Screens at 1440×900, 1920×1080, 1280×800, 768×1024 and 390×844, plus the full scroll. For each: Does it read as the same institution as Project 2030 and Home with the logo covered? Does every section have one idea? Does every dot visual say something true? Is any section a template pattern? Would it hold up without its animation?
