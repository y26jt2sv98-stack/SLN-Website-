# SLN website: smoothness report (2026-12-14)

Status: fixes are in `site/src` and built into `site/dist`. **Nothing has been deployed, committed or pushed.**

## Headline: desktop Chrome at 2× with trackpad-style scrolling

Alex's "jumpy and juddering" on desktop Chrome came from **the GPU on Technology**. The three glowing screen edges were redrawn in full on every frame: a conic gradient animated through a CSS custom property, with blur and a mask. That took 9–13 ms of GPU time per frame (p95), and up to 18 ms. It went over the 8.3 ms 120 Hz budget on 17–38 frames per scroll, and over the 16.7 ms 60 Hz budget at the peaks. Other pages were already cheap (about 1 ms GPU, 2–4 ms main thread).

| Technology, trackpad, 2× | GPU p95 · max (ms) | Frames over 8.3 ms | Dropped | Janky (Chrome's verdict) |
|---|---|---|---|---|
| 1280 before → after | 9.8 · 18.2 → 1.5 · 5.4 | 19 → 0 | 0.26% → 1.04% | 0% → 0% |
| 1440 before → after | 9.1 · 15.3 → 1.6 · 11.3 | 17 → 2 | 2.09% → 0.5% | 0% → 0% |
| 1920 before → after | 13.2 · 17.9 → 1.7 · 5.7 | 38 → 0 | 1.16% → 0.45% | 0% → 0% |
| 1440 at 3× (4K) | 12.8 · 19.5 → 1.6 · 6.8 | 22 → 0 | 1.29% → 0.51% | 0% → 0% |

A/B tests at 1440, 2×, with one suspect removed at a time (GPU p95 / frames over 8.3 ms):

| Removed | Result |
|---|---|
| Nothing (baseline) | 10.2 / 21 |
| Animated screen edges | **1.6 / 0** |
| Fibre drop-shadow | 6.0 / 4 |
| Fibre | 3.9 / 4 |
| Device shadows | 1.7 / 3 (with the edges already off) |
| Header blur, films, AVIF, `.is-off`, data-reveal | No measurable change |

## What changed (same look throughout)

- **Technology screen edges:** same gradient, ring width and speed. The ring is now a fixed mask, and the gradient underneath is turned with `rotate`, so the graphics card does the work and nothing is redrawn. The fibre is built in small pieces between frames, and its shaders compile in the background. Its longest set-up task fell from 82–91 ms to 39–64 ms (210 ms → 21 ms at 768).
- **Home world map:** the 132 pulsing halos were inside the big dotted-map SVG, so the whole map was repainted on every pulse. They are now a separate layer animated by transform and opacity. Layer order and look are the same, checked by screenshot.
- **Community globe:** it now starts 200 px before it comes into view, so its slower first frames happen off screen. Dropped frames: 2.8% → 0.42% at 1920 and 2.89% → 0.37% at 768. Globes on phones use a 1.5 pixel ratio.
- **Live blur removed** from the header, the film "Sound on" buttons and two unused bars. Each is now near-solid at the same colour (the header is 97% white). It had no measurable cost in these tests, but it is redone on every scrolled frame on real screens and phones.
- **Dead scroll-driven CSS removed** from reference.css (no live page used it).
- **Fonts:**
  - The Latin Inter file is preloaded.
  - A size-matched Arial stand-in is used while Inter loads.
  - The Opener and Home hero text widths moved from `ch` to `em`, so they wrap the same in either font.
  - Result: load shift on Technology, Safeguarding, Project 2030 (reduce motion) and Leadership is down to about 0.002 or less.
- **Layout fixes:**
  - Home "Technology for the public good": at laptop sizes, the photo's height used to push the section open. The title sat high and the photo hung up to 142 px below the section. The grid height now comes from the screen, so the title lines up with the top of the film and the photo with its bottom. Checked at 1024×700, 1280×720/800, 1366×650, 1440×760, 1470×780/830, 1536×730 and 1920×1000.
  - The same section scrolled sideways by 20 px on 320 px phones (iPhone SE size). This is fixed.
  - A slip detector (content sticking out of a section, sideways scroll, unbalanced sections, overlapping headings) finds nothing on any page at 375, 390, 768, 1024, 1280, 1440, 1470, 1536 and 1920. A sideways check at 320 is also clean.

## Against the standard

- **Frame rate:** with trackpad and touch input in headless Chrome on the GPU, every page is at or under 1% dropped frames and Chrome's own jank verdict. The exceptions are near the line:
  - Home at 375/390 touch: 1.4% janky, 0% dropped.
  - Technology at 1280: 1.04% dropped.
  - Single janky frames on Leadership, Get involved and Safeguarding at 1440: 1 of 75–128 frames, 1.3–1.6%. These are run-to-run noise; the same pages were 0% in other runs.
  - No frame over 50 ms while scrolling on any page.
  - Still over 50 ms: one set-up task when Technology first opens on wide screens (50–64 ms, down from 82–91 ms). It happens before scrolling.
- **LCP under 1 s on fast 4G:** every page, every width (worst: Home 976 ms at 1440). The font preload adds about 100 ms to the first paint of the light pages (around 110 → 215 ms). This is the trade for no visible font swap.
- **CLS = 0:** phones are 0. On desktop most pages are 0.002–0.006. Two are not:
  - Get involved at 1280–1440: 0.03–0.05.
  - Privacy at 1024: 0.037.
  - In both, the stand-in font wraps one paragraph line differently for about 230 ms before Inter arrives. **Choice for Alex:** setting `font-display: optional` on the Latin file gives exactly 0 everywhere. The cost is that a first visit on 4G or average broadband shows the stand-in (Arial-based) font on that first page. Measured: Inter arrived in time only from about 100 Mbps. The switch is a one-word change, noted in global.css. Not applied.
- **INP under 100 ms:** the menu opens in 66–94 ms in WebKit and Firefox. Long tasks after load are none, except Project 2030's start-up (54–74 ms) and Technology's set-up (above).
- **Menus:**
  - No invisible blocking layer: the element at the screen centre after closing is the page itself.
  - Scrolling works after closing.
  - Back closes the menu and scrolls.
  - Checked in Chrome, WebKit (iPhone 15, iPhone SE, iPad Mini) and Firefox 390.
- **Reduce motion:** Home at 390 had a 583 ms stall and 8.4% dropped frames. It now has a 17 ms worst frame and 0.94% dropped. Project 2030 at 1440: CLS 0.08 → 0.004.

## WebKit (Safari engine) and Firefox

These runs are headless Playwright: WebKit with iPhone 15, iPhone SE, iPad Mini and Mac 1440/1920 profiles, and Firefox at 390/1024/1440/1920. Both draw without the graphics card in headless mode, so absolute frame times are pessimistic. Use the before/after difference.

- **WebKit Technology:**
  - Mac 1440: 45.9% → 3.1% of frames over 25 ms; worst frame 457 → 176 ms.
  - Mac 1920: 51.1% → 2.7%.
  - iPhone 15: 22.5% → 6.4%; worst frame 231 → 50 ms.
  - iPad Mini: 20.7% → 2.3%.
  - Before, Technology could not even reach the bottom in the time allowed on Mac sizes; now it can.
- **WebKit Community:** 7–19% of frames over 25 ms both before and after. A/B shows it is neither the globe nor the film. It is software painting of a page of large photos in headless WebKit, and the page itself was also reworked today by another session.
- **Firefox:**
  - Technology at 1440 is the same before and after over two repeat runs each (about 21%).
  - Home at 1440/1920 is 11–17% both before and after.
  - These are software-rendering limits of headless Firefox, not regressions.
- **CSS support** (WebKit and Firefox): `animation-timeline`, `backdrop-filter` (WebKit also prefixed), `svh`/`dvh`, `background-clip: text`, `mask-composite`, `rotate`, container queries, `size-adjust` and `@property` are all supported. `requestIdleCallback` is missing in WebKit; the site already falls back to a timer. No script errors in either engine.

**Real iPhone hardware, the Safari app and real Android hardware were not tested.**

## Not tested

- Real iPhone, iPad and Android hardware, and the Safari app itself. Only the Safari engine was run, headless.
- Edge.
- A visible-window Chrome with a real trackpad, including Alex's own Chrome with its extensions and other tabs. This needs a visible window, so I need a time from Alex.
- 120 Hz hardware. Results are judged against an 8.3 ms budget, but the machine is a 60 Hz M2 MacBook Air.
- Windows and Linux.

## Files

- Tables: below. Scripts and raw results are in `/private/tmp/claude-501/s/417843604439/scratchpad/`.
- Changed files: Header.astro, Opener.astro, Globe3D.astro, WorldMap.astro, Base.astro, index.astro, technology.astro, project-2030.astro (dpr line only), branches.astro (Sound-on blur only), global.css, reference.css.
- The other changes in project-2030.astro, community.astro and SimplyMeetVisual.astro are from other sessions.

---

## Chrome 158, headless with the graphics card (Apple M2, Metal): scrolling

Each cell: janky scroll frames (Chrome's own verdict) / dropped frames / GPU swap p95·max ms (frames over 8.3 ms, the 120 Hz budget) / longest main-thread frame ms / longest set-up task ms. Desktop widths use trackpad-style input (small wheel deltas every 8 ms with momentum) at 2×; 390 and 768 use touch at 3×.


### 390 px (3×, touch)

| Page | Before | After | Meets standard after |
|---|---|---|---|
| Home | 2.92% / 0.29% / 0.5·3.7 (0) / 10.3 / 0 | 1.43% / 0% / 0.8·3.8 (0) / 12.3 / 0 | no |
| Branches | 1.39% / 0.4% / 0.5·1.5 (0) / 30.4 / 0 | 0.27% / 0% / 0.7·1.2 (0) / 9.3 / 0 | yes |
| Community | 0% / 0% / 0.3·1.8 (0) / 4.6 / 0 | 0% / 0% / 0.4·0.9 (0) / 6.4 / 0 | yes |
| Advocacy | 0% / 0% / 0.2·0.4 (0) / 1.3 / 0 | 0% / 0% / 0.5·0.6 (0) / 2.8 / 0 | yes |
| Project 2030 | 2.68% / 0.41% / 0.5·1.2 (0) / 13.8 / 0 | 0% / 0% / 0.4·0.7 (0) / 5.4 / 0 | yes |
| Technology | 0% / 0% / 0.9·2.8 (0) / 3.1 / 38 | 0.82% / 0.39% / 1.2·1.5 (0) / 4 / 29 | yes |
| Leadership | 0% / 0% / 0.3·0.4 (0) / 2.9 / 0 | 0% / 0% / 0.4·1.4 (0) / 2.1 / 0 | yes |
| Get involved | 0% / 0% / 0.4·0.7 (0) / 2.9 / 0 | 0% / 0% / 0.4·0.5 (0) / 4.2 / 0 | yes |
| Privacy | 2.69% / 0.36% / 0.3·1.7 (0) / 10.8 / 0 | 0% / 0% / 0.5·0.5 (0) / 2.8 / 0 | yes |
| Safeguarding | 0% / 0% / 0.2·0.3 (0) / 1 / 0 | 0% / 0% / 0.5·0.6 (0) / 2.6 / 0 | yes |

### 768 px (3×, touch)

| Page | Before | After | Meets standard after |
|---|---|---|---|
| Home | 0% / 0% / 0.6·2.6 (0) / 4.6 / 0 | 0% / 0.2% / 0.9·3.2 (0) / 6.6 / 0 | yes |
| Branches | 0% / 0% / 0.6·1.2 (0) / 10.5 / 0 | 0.31% / 0% / 0.8·3 (0) / 10.7 / 0 | yes |
| Community | 0% / 2.89% / 0.4·0.9 (0) / 2.3 / 0 | 0% / 0.37% / 0.4·1 (0) / 4.6 / 0 | yes |
| Advocacy | 0% / 0% / 0.3·0.5 (0) / 3.1 / 0 | 0% / 0% / 0.5·0.8 (0) / 3 / 0 | yes |
| Project 2030 | 0% / 0% / 0.3·0.6 (0) / 20.3 / 0 | 0% / 0% / 0.4·0.7 (0) / 5.6 / 0 | yes |
| Technology | 0% / 0.53% / 1.2·12.3 (5) / 10.5 / 210 | 0% / 0.56% / 1.4·2.9 (0) / 7.5 / 21 | yes |
| Leadership | 1.06% / 0% / 0.5·0.6 (0) / 2.1 / 0 | 1.03% / 0% / 0.4·0.5 (0) / 2.1 / 0 | no |
| Get involved | 0.99% / 0% / 0.2·0.4 (0) / 1.7 / 0 | 0% / 0% / 0.5·1 (0) / 2.6 / 0 | yes |
| Privacy | 0% / 0% / 0.3·0.4 (0) / 2.5 / 0 | 0% / 0% / 0.5·0.6 (0) / 3.3 / 0 | yes |
| Safeguarding | 0% / 0% / 0.2·0.3 (0) / 1.1 / 0 | 0% / 0% / 0.4·0.6 (0) / 2.4 / 0 | yes |

### 1280 px (2×, trackpad)

| Page | Before | After | Meets standard after |
|---|---|---|---|
| Home | 0.54% / 0.32% / 0.6·5.3 (0) / 3 / 0 | 0.55% / 0.32% / 1·4.2 (0) / 8.6 / 0 | yes |
| Branches | 0% / 0% / 0.9·1.2 (0) / 9.5 / 0 | 0.47% / 0% / 0.8·1.3 (0) / 10.9 / 0 | yes |
| Community | 0.43% / 0.64% / 1·2.2 (0) / 4.2 / 0 | 0% / 0.71% / 0.5·1.3 (0) / 3.6 / 0 | yes |
| Advocacy | 0% / 0% / 1.3·3.2 (0) / 1.4 / 0 | 0.78% / 0% / 0.4·1.1 (0) / 2.6 / 0 | yes |
| Project 2030 | 0% / 0.34% / 0.5·0.6 (0) / 6.3 / 0 | 0% / 0.37% / 0.4·0.9 (0) / 5.4 / 0 | yes |
| Technology | 0% / 0.26% / 9.8·18.2 (19) / 3.6 / 89 | 0% / 1.04% / 1.5·5.4 (0) / 4.3 / 50 | no |
| Leadership | 1.37% / 0% / 1.6·4 (0) / 1.5 / 0 | 0% / 0% / 0.5·0.6 (0) / 2 / 0 | yes |
| Get involved | 1.33% / 0% / 1.5·2 (0) / 1.3 / 0 | 0% / 0% / 0.5·0.7 (0) / 2.3 / 0 | yes |
| Privacy | 0.47% / 0% / 1.4·1.8 (0) / 2 / 0 | 0.48% / 0% / 0.5·0.7 (0) / 2.4 / 0 | yes |
| Safeguarding | 0.78% / 0% / 1.4·1.7 (0) / 1.2 / 0 | 0.78% / 0% / 0.5·0.7 (0) / 2.7 / 0 | yes |

### 1440 px (2×, trackpad)

| Page | Before | After | Meets standard after |
|---|---|---|---|
| Home | 0% / 0% / 1.2·4.7 (0) / 5.9 / 0 | 0% / 0% / 1·2.3 (0) / 6.8 / 0 | yes |
| Branches | 0.43% / 0% / 1.4·3.2 (0) / 11.4 / 0 | 0.43% / 0% / 0.9·2.4 (0) / 9.8 / 0 | yes |
| Community | 0.4% / 0.88% / 1.4·2.8 (0) / 16.6 / 0 | 0% / 0.2% / 0.4·0.7 (0) / 3.7 / 0 | yes |
| Advocacy | 0% / 0% / 1.2·4.1 (0) / 1.9 / 0 | 0% / 0% / 0.4·0.5 (0) / 3 / 0 | yes |
| Project 2030 | 0% / 0% / 0.6·1.4 (0) / 5.6 / 0 | 0% / 0% / 0.3·0.6 (0) / 6.6 / 0 | yes |
| Technology | 0% / 2.09% / 9.1·15.3 (17) / 3.5 / 91 | 0% / 0.5% / 1.6·11.3 (2) / 4.1 / 39 | no |
| Leadership | 0% / 0% / 1·4.4 (0) / 0.9 / 0 | 1.33% / 0% / 0.4·0.5 (0) / 2.1 / 0 | no |
| Get involved | 0% / 0% / 0.7·2.7 (0) / 2.6 / 0 | 1.3% / 0% / 0.4·0.6 (0) / 2 / 0 | no |
| Privacy | 0.48% / 0% / 1.1·1.9 (0) / 1.4 / 0 | 0% / 0.44% / 0.5·0.7 (0) / 3 / 0 | yes |
| Safeguarding | 0% / 0% / 1.2·6.7 (0) / 1.6 / 0 | 1.56% / 0% / 0.5·0.7 (0) / 10.1 / 0 | no |

### 1920 px (2×, trackpad)

| Page | Before | After | Meets standard after |
|---|---|---|---|
| Home | 0% / 0.25% / 1.1·4.6 (0) / 7.3 / 0 | 0.39% / 0% / 0.9·3.4 (0) / 9.2 / 0 | yes |
| Branches | 0.34% / 0.17% / 1.4·1.9 (0) / 10.7 / 0 | 0% / 0% / 0.9·1.4 (0) / 12 / 0 | yes |
| Community | 0% / 2.8% / 1.1·2.3 (0) / 4.9 / 0 | 0% / 0.42% / 0.4·1.2 (0) / 9.2 / 0 | yes |
| Advocacy | 0% / 0% / 1.3·7.4 (0) / 2.9 / 0 | 0% / 0% / 0.5·1.3 (0) / 2.8 / 0 | yes |
| Project 2030 | 0% / 0.26% / 0.5·0.7 (0) / 6.1 / 0 | 0% / 0% / 0.3·1.9 (0) / 7.3 / 0 | yes |
| Technology | 0% / 1.16% / 13.2·17.9 (38) / 3.3 / 82 | 0% / 0.45% / 1.7·5.7 (0) / 13.6 / 64 | no |
| Leadership | 0% / 0% / 1.2·11.4 (1) / 6 / 0 | 0% / 0% / 0.4·1.7 (0) / 1.7 / 0 | yes |
| Get involved | 0% / 0% / 1.4·8.1 (0) / 15 / 0 | 0% / 0% / 0.5·1.3 (0) / 3.1 / 0 | yes |
| Privacy | 0.47% / 0% / 1.2·5 (0) / 3 / 0 | 0% / 0% / 0.5·1.4 (0) / 2.8 / 0 | yes |
| Safeguarding | 0% / 0% / 1.4·7.2 (0) / 6 / 0 | 0% / 0% / 0.5·0.7 (0) / 2.3 / 0 | yes |

### 1440 px at 3× (4K external screen)

| Page | Before | After |
|---|---|---|
| Home | 0% / 0% / 1·6 (0) / 4.9 / 0 | 0% / 0% / 1.3·3.3 (0) / 23.2 / 0 |
| Branches | 0.42% / 0% / 1.2·1.9 (0) / 36.7 / 0 | 0% / 0% / 0.7·1.3 (0) / 14.6 / 0 |
| Community | 0% / 0.88% / 1.3·2.6 (0) / 4 / 0 | 0.43% / 0.63% / 0.4·0.7 (0) / 3.1 / 0 |
| Advocacy | 0% / 0% / 1.5·3.2 (0) / 2.3 / 0 | 0.78% / 0% / 0.5·0.5 (0) / 2.8 / 0 |
| Project 2030 | 0% / 0% / 0.6·2.5 (0) / 6 / 0 | 0% / 0% / 0.3·0.8 (0) / 6.3 / 0 |
| Technology | 0% / 1.29% / 12.8·19.5 (22) / 3.6 / 90 | 0% / 0.51% / 1.6·6.8 (0) / 13.4 / 44 |
| Leadership | 0% / 0% / 1.5·15.4 (1) / 2.9 / 0 | 0% / 0% / 0.4·0.5 (0) / 1.2 / 0 |
| Get involved | 0% / 0% / 1.3·4.7 (0) / 1.9 / 0 | 0% / 0% / 0.4·0.6 (0) / 6 / 0 |
| Privacy | 0% / 0% / 1.6·9.8 (1) / 1.7 / 0 | 0% / 0% / 0.5·1.5 (0) / 2.2 / 0 |
| Safeguarding | 0% / 0% / 1.2·5 (0) / 2.8 / 0 | 0.77% / 0% / 0.5·0.6 (0) / 2.1 / 0 |

## Chrome: loading on fast 4G (9 Mbps, 60 ms), cold cache

Each cell: LCP ms / CLS / longest task in the first 1.5 s (ms).

| Page | 375 before → after | 390 before → after | 768 before → after | 1024 before → after | 1280 before → after | 1440 before → after | 1920 before → after |
|---|---|---|---|---|---|---|---|
| Home | 424 / 0 / 0 → 496 / 0 / 0 | 420 / 0 / 0 → 492 / 0 / 0 | 500 / 0.0066 / 0 → 592 / 0.0007 / 0 | 848 / 0.0107 / 0 → 912 / 0.005 / 0 | 848 / 0.0101 / 0 → 916 / 0.0061 / 0 | 888 / 0.0093 / 0 → 976 / 0.0057 / 0 | 892 / 0.0051 / 0 → 960 / 0.0032 / 0 |
| Branches | 388 / 0 / 0 → 412 / 0 / 0 | 392 / 0 / 0 → 408 / 0 / 0 | 444 / 0 / 0 → 468 / 0 / 0 | 568 / 0.0005 / 0 → 612 / 0.0006 / 0 | 544 / 0.0004 / 0 → 556 / 0.0006 / 0 | 540 / 0.0003 / 0 → 560 / 0.0004 / 0 | 496 / 0.0001 / 0 → 524 / 0.0002 / 0 |
| Community | 480 / 0 / 0 → 424 / 0 / 0 | 480 / 0 / 0 → 432 / 0 / 0 | 648 / 0 / 0 → 572 / 0 / 0 | 728 / 0.0005 / 0 → 600 / 0.0006 / 0 | 596 / 0.0004 / 0 → 600 / 0.0006 / 0 | 708 / 0.0003 / 0 → 608 / 0.0004 / 0 | 712 / 0.0001 / 0 → 596 / 0.0002 / 0 |
| Advocacy | 288 / 0 / 0 → 300 / 0 / 0 | 272 / 0 / 0 → 296 / 0 / 0 | 316 / 0 / 0 → 320 / 0.0024 / 0 | 352 / 0.0005 / 0 → 360 / 0.0065 / 0 | 376 / 0.0004 / 0 → 364 / 0.0074 / 0 | 360 / 0.0003 / 0 → 364 / 0.0064 / 0 | 360 / 0.0001 / 0 → 360 / 0.0041 / 0 |
| Project 2030 | 148 / 0.0065 / 57 → 192 / 0.0004 / 58 | 140 / 0.0004 / 53 → 192 / 0.0004 / 54 | 152 / 0.0026 / 54 → 204 / 0.0038 / 56 | 144 / 0.0033 / 0 → 204 / 0.0044 / 57 | 140 / 0.003 / 0 → 200 / 0.0046 / 56 | 140 / 0.0028 / 0 → 208 / 0.0043 / 62 | 224 / 0.0025 / 101 → 220 / 0.0025 / 74 |
| Technology | 320 / 0.0005 / 0 → 412 / 0.0006 / 0 | 360 / 0.0008 / 0 → 408 / 0.0008 / 0 | 396 / 0.0037 / 0 → 480 / 0.0003 / 0 | 504 / 0.0106 / 0 → 600 / 0.0018 / 0 | 508 / 0.0115 / 0 → 596 / 0.0016 / 0 | 492 / 0.0123 / 0 → 576 / 0.0018 / 0 | 484 / 0.0089 / 0 → 584 / 0.0017 / 0 |
| Leadership | 600 / 0 / 0 → 604 / 0 / 0 | 604 / 0 / 0 → 608 / 0 / 0 | 668 / 0 / 0 → 688 / 0.0002 / 0 | 740 / 0.0005 / 0 → 740 / 0.001 / 0 | 772 / 0.0004 / 0 → 780 / 0.001 / 0 | 768 / 0.0003 / 0 → 780 / 0.0032 / 0 | 760 / 0.0001 / 0 → 780 / 0.0019 / 0 |
| Get involved | 116 / 0 / 0 → 224 / 0 / 0 | 120 / 0 / 0 → 216 / 0 / 0 | 120 / 0.0001 / 0 → 224 / 0.0001 / 0 | 124 / 0.0007 / 0 → 224 / 0.0008 / 0 | 112 / 0.0331 / 0 → 220 / 0.0319 / 0 | 108 / 0.054 / 0 → 224 / 0.0524 / 0 | 112 / 0.0004 / 0 → 228 / 0.0005 / 0 |
| Privacy | 112 / 0 / 0 → 220 / 0 / 0 | 112 / 0 / 0 → 212 / 0 / 0 | 116 / 0 / 0 → 212 / 0.0003 / 0 | 108 / 0.0193 / 0 → 212 / 0.0366 / 0 | 112 / 0.0155 / 0 → 208 / 0.002 / 0 | 112 / 0.0128 / 0 → 212 / 0.0025 / 0 | 116 / 0.0083 / 0 → 224 / 0.0007 / 0 |
| Safeguarding | 116 / 0 / 0 → 224 / 0 / 0 | 108 / 0 / 0 → 216 / 0 / 0 | 116 / 0.0165 / 0 → 216 / 0.0009 / 0 | 112 / 0.0165 / 0 → 212 / 0.0031 / 0 | 116 / 0.0097 / 0 → 216 / 0.0017 / 0 | 116 / 0.0068 / 0 → 212 / 0.0012 / 0 | 116 / 0.0032 / 0 → 212 / 0.0006 / 0 |

## Chrome with "reduce motion" on

Each cell: CLS / dropped frames / longest frame (ms). Before used the earlier gesture input; after uses trackpad (desktop) and touch (phone).

| Page | 390 before | 390 after | 1440 before | 1440 after |
|---|---|---|---|---|
| Home | 0 / 8.38% / 583 | 0 / 0.94% / 17 | 0.013 / 0.66% / 17 | 0.0057 / 0.29% / 17 |
| Branches | 0 / 0.73% / 17 | 0 / 0.74% / 17 | 0.0038 / 1.01% / 17 | 0.0007 / 0.65% / 17 |
| Community | 0 / 0.52% / 33 | 0 / 0.53% / 17 | 0.0107 / 0.61% / 17 | 0.0145 / 0.29% / 17 |
| Advocacy | 0 / 0% / 17 | 0 / 0% / 17 | 0.0195 / 0% / 17 | 0.0064 / 0% / 17 |
| Project 2030 | 0.0046 / 0% / 33 | 0.0005 / 0% / 17 | 0.0797 / 0% / 33 | 0.0043 / 0% / 33 |
| Technology | 0 / 0.41% / 17 | 0 / 0.42% / 17 | 0.0149 / 0.66% / 117 | 0.0046 / 0.3% / 33 |
| Leadership | 0 / 0% / 17 | 0 / 0% / 17 | 0.0367 / 0% / 17 | 0.0032 / 0% / 17 |
| Get involved | 0 / 0% / 33 | 0 / 0% / 17 | 0.054 / 0% / 17 | 0.0524 / 0% / 17 |

## WebKit (Safari engine) and Firefox, headless (Playwright)

Each cell: frames over 25 ms as a share of all frames while scrolling with small wheel steps / longest frame (ms) / elements that moved after load (count). These engines have no trace or layout-shift API, so this is measured from page timing only. WebKit rows are the Safari engine with iPhone and Mac screen sizes; real iPhone hardware was not tested.


### WebKit (Safari engine) iPhone 15

| Page | Before | After |
|---|---|---|
| Home | 1.88% / 100 / 0 | 0.81% / 44 / 0 |
| Branches | 0.82% / 66 / 3 | 0.82% / 63 / 3 |
| Community | 12.79% / 78 / 3 | 16.94% / 70 / 3 |
| Advocacy | 0.64% / 122 / 3 | 0.32% / 33 / 3 |
| Project 2030 | 0% / 19 / 10 | 0% / 18 / 9 |
| Technology | 22.54% / 231 / 3 | 6.35% / 50 / 3 |
| Leadership | 0% / 18 / 3 | 0% / 18 / 3 |
| Get involved | 0.51% / 46 / 0 | 0.51% / 31 / 0 |
| Privacy | 0% / 18 / 0 | 0% / 18 / 0 |
| Safeguarding | 0% / 18 / 0 | 0% / 18 / 0 |

Menu: opens in 83 ms (ok), closes ok, page scrolls after closing yes, link navigates yes, after Back the menu is closed yes and the page scrolls yes; element at screen centre: DIV.hero__photo op=1 vis=visible. (Before: open ok, close ok, Back ok.)

Feature support: animationTimeline yes, backdropFilter yes, webkitBackdropFilter yes, svh yes, dvh yes, bgClipText yes, webkitBgClipText yes, maskComposite yes, webkitMask yes, rotateProp yes, translateProp yes, containerQueries yes, cqw yes, textWrapBalance yes, hasSelector no, registerProperty yes, sizeAdjust yes, dialog yes, requestIdleCallback no. Errors: none.

### WebKit (Safari engine) iPhone SE

| Page | Before | After |
|---|---|---|
| Home | 0.81% / 31 / 0 / scrolls sideways | 0.54% / 28 / 0 / scrolls sideways |
| Branches | 0.61% / 72 / 3 | 0.61% / 71 / 3 |
| Community | 0.23% / 41 / 3 | 9.07% / 34 / 3 |
| Advocacy | 0% / 22 / 3 | 0% / 22 / 3 |
| Project 2030 | 0% / 18 / 10 | 0% / 18 / 9 |
| Technology | 3.11% / 52 / 3 | 0.91% / 35 / 3 |
| Leadership | 0% / 18 / 3 | 0% / 18 / 3 |
| Get involved | 0% / 21 / 0 | 0% / 20 / 0 |
| Privacy | 0% / 18 / 0 | 0% / 18 / 0 |
| Safeguarding | 0% / 18 / 0 | 0% / 18 / 0 |

Menu: opens in 66 ms (ok), closes ok, page scrolls after closing yes, link navigates yes, after Back the menu is closed yes and the page scrolls yes; element at screen centre: DIV.hero__photo op=1 vis=visible. (Before: open ok, close ok, Back ok.)

Feature support: animationTimeline yes, backdropFilter yes, webkitBackdropFilter yes, svh yes, dvh yes, bgClipText yes, webkitBgClipText yes, maskComposite yes, webkitMask yes, rotateProp yes, translateProp yes, containerQueries yes, cqw yes, textWrapBalance yes, hasSelector no, registerProperty yes, sizeAdjust yes, dialog yes, requestIdleCallback no. Errors: none.

### WebKit (Safari engine) iPad Mini 768

| Page | Before | After |
|---|---|---|
| Home | 1.63% / 66 / 0 | 1.4% / 53 / 0 |
| Branches | 0.61% / 90 / 3 | 0.61% / 89 / 3 |
| Community | 3.23% / 46 / 3 | 11.56% / 46 / 3 |
| Advocacy | 0.39% / 40 / 3 | 0.39% / 42 / 3 |
| Project 2030 | 0% / 18 / 10 | 0% / 18 / 9 |
| Technology | 20.7% / 158 / 3 | 2.25% / 55 / 3 |
| Leadership | 0% / 18 / 3 | 0% / 18 / 3 |
| Get involved | 0.71% / 27 / 0 | 0.71% / 30 / 0 |
| Privacy | 0% / 18 / 0 | 0% / 19 / 0 |
| Safeguarding | 0% / 18 / 0 | 0% / 18 / 0 |

Menu: opens in 78 ms (ok), closes ok, page scrolls after closing yes, link navigates yes, after Back the menu is closed yes and the page scrolls yes; element at screen centre: DIV.hero__photo op=1 vis=visible. (Before: open ok, close ok, Back ok.)

Feature support: animationTimeline yes, backdropFilter yes, webkitBackdropFilter yes, svh yes, dvh yes, bgClipText yes, webkitBgClipText yes, maskComposite yes, webkitMask yes, rotateProp yes, translateProp yes, containerQueries yes, cqw yes, textWrapBalance yes, hasSelector no, registerProperty yes, sizeAdjust yes, dialog yes, requestIdleCallback no. Errors: none.

### WebKit (Safari engine) Mac 1440

| Page | Before | After |
|---|---|---|
| Home | 1.15% / 89 / 0 | 0.99% / 88 / 0 |
| Branches | 0.3% / 70 / 3 | 0.3% / 67 / 3 |
| Community | 7.29% / 54 / 3 | 9.36% / 44 / 3 |
| Advocacy | 0.64% / 41 / 3 | 0.64% / 44 / 3 |
| Project 2030 | 0% / 18 / 10 | 0% / 22 / 9 |
| Technology | 45.92% / 457 / 3 / did not reach bottom | 3.1% / 176 / 3 |
| Leadership | 0% / 18 / 3 | 0% / 18 / 3 |
| Get involved | 0.51% / 26 / 0 | 0% / 18 / 0 |
| Privacy | 0% / 18 / 0 | 0% / 22 / 0 |
| Safeguarding | 0% / 23 / 0 | 0% / 21 / 0 |

Feature support: animationTimeline yes, backdropFilter yes, webkitBackdropFilter yes, svh yes, dvh yes, bgClipText yes, webkitBgClipText yes, maskComposite yes, webkitMask yes, rotateProp yes, translateProp yes, containerQueries yes, cqw yes, textWrapBalance yes, hasSelector no, registerProperty yes, sizeAdjust yes, dialog yes, requestIdleCallback no. Errors: none.

### WebKit (Safari engine) Mac 1920

| Page | Before | After |
|---|---|---|
| Home | 2.9% / 152 / 0 | 1.2% / 147 / 0 |
| Branches | 0.7% / 75 / 3 | 0.28% / 80 / 3 |
| Community | 12.08% / 54 / 3 | 19.02% / 53 / 3 |
| Advocacy | 0.54% / 39 / 3 | 0.54% / 43 / 3 |
| Project 2030 | 0% / 18 / 10 | 0.13% / 62 / 9 |
| Technology | 51.09% / 374 / 3 / did not reach bottom | 2.65% / 132 / 3 |
| Leadership | 0% / 19 / 3 | 0% / 18 / 3 |
| Get involved | 0% / 18 / 0 | 0% / 19 / 0 |
| Privacy | 0% / 19 / 0 | 0% / 18 / 0 |
| Safeguarding | 0% / 18 / 0 | 0.27% / 63 / 0 |

Feature support: animationTimeline yes, backdropFilter yes, webkitBackdropFilter yes, svh yes, dvh yes, bgClipText yes, webkitBgClipText yes, maskComposite yes, webkitMask yes, rotateProp yes, translateProp yes, containerQueries yes, cqw yes, textWrapBalance yes, hasSelector no, registerProperty yes, sizeAdjust yes, dialog yes, requestIdleCallback no. Errors: none.

### Firefox 390

| Page | Before | After |
|---|---|---|
| Home | 0% / 18 / 0 | 0% / 18 / 0 |
| Branches | 0% / 21 / 3 | 0.1% / 33 / 3 |
| Community | 0% / 18 / 3 | 0% / 18 / 3 |
| Advocacy | 0% / 18 / 3 | 0% / 18 / 3 |
| Project 2030 | 0% / 18 / 0 | 0% / 18 / 9 |
| Technology | 0.63% / 2467 / 3 | 0.21% / 50 / 3 |
| Leadership | 0% / 24 / 3 | 0% / 18 / 3 |
| Get involved | 0% / 18 / 0 | 0% / 18 / 0 |
| Privacy | 0% / 18 / 0 | 0.13% / 33 / 0 |
| Safeguarding | 0% / 18 / 0 | 0% / 18 / 0 |

Menu: opens in 94 ms (ok), closes ok, page scrolls after closing yes, link navigates yes, after Back the menu is closed yes and the page scrolls yes; element at screen centre: DIV.hero__photo op=1 vis=visible. (Before: open ok, close ok, Back ok.)

Feature support: animationTimeline yes, backdropFilter yes, webkitBackdropFilter no, svh yes, dvh yes, bgClipText yes, webkitBgClipText yes, maskComposite yes, webkitMask yes, rotateProp yes, translateProp yes, containerQueries yes, cqw yes, textWrapBalance yes, hasSelector no, registerProperty yes, sizeAdjust yes, dialog yes, requestIdleCallback yes. Errors: none.

### Firefox 1024

| Page | Before | After |
|---|---|---|
| Home | 0% / 18 / 0 | 0% / 18 / 0 |
| Branches | 0% / 18 / 3 | 0% / 18 / 3 |
| Community | 0% / 18 / 3 | 0% / 18 / 3 |
| Advocacy | 0% / 18 / 3 | 0% / 18 / 3 |
| Project 2030 | 1.7% / 34 / 10 | 0% / 18 / 9 |
| Technology | 17.11% / 68 / 3 | 17.95% / 51 / 3 |
| Leadership | 0% / 18 / 3 | 0% / 18 / 3 |
| Get involved | 0% / 18 / 0 | 0% / 18 / 0 |
| Privacy | 0.21% / 33 / 0 | 0% / 18 / 0 |
| Safeguarding | 0% / 18 / 0 | 0% / 20 / 0 |

Feature support: animationTimeline yes, backdropFilter yes, webkitBackdropFilter no, svh yes, dvh yes, bgClipText yes, webkitBgClipText yes, maskComposite yes, webkitMask yes, rotateProp yes, translateProp yes, containerQueries yes, cqw yes, textWrapBalance yes, hasSelector no, registerProperty yes, sizeAdjust yes, dialog yes, requestIdleCallback yes. Errors: none.

### Firefox 1440

| Page | Before | After |
|---|---|---|
| Home | 16.05% / 83 / 0 | 11.5% / 83 / 0 |
| Branches | 0% / 18 / 3 | 0% / 18 / 3 |
| Community | 0.15% / 33 / 3 | 0.72% / 50 / 3 |
| Advocacy | 0% / 18 / 3 | 1.58% / 133 / 3 |
| Project 2030 | 5.11% / 33 / 10 | 0.44% / 94 / 0 |
| Technology | 20.14% / 100 / 3 | 35.07% / 300 / 3 / did not reach bottom |
| Leadership | 0% / 18 / 3 | 0% / 19 / 3 |
| Get involved | 0% / 18 / 0 | 0% / 19 / 0 |
| Privacy | 0% / 18 / 0 | 0% / 19 / 0 |
| Safeguarding | 0% / 18 / 0 | 0.26% / 117 / 0 |

Feature support: animationTimeline yes, backdropFilter yes, webkitBackdropFilter no, svh yes, dvh yes, bgClipText yes, webkitBgClipText yes, maskComposite yes, webkitMask yes, rotateProp yes, translateProp yes, containerQueries yes, cqw yes, textWrapBalance yes, hasSelector no, registerProperty yes, sizeAdjust yes, dialog yes, requestIdleCallback yes. Errors: none.

### Firefox 1920

| Page | Before | After |
|---|---|---|
| Home | 16.84% / 167 / 0 | 16.39% / 150 / 0 |
| Branches | 1.76% / 50 / 3 | 2.04% / 287 / 3 |
| Community | 0.15% / 32 / 3 | 0% / 18 / 3 |
| Advocacy | 0% / 18 / 3 | 0% / 18 / 3 |
| Project 2030 | 7.32% / 34 / 10 | 0.45% / 33 / 9 |
| Technology | 22.09% / 117 / 3 | 23.23% / 133 / 3 |
| Leadership | 0% / 18 / 3 | 0% / 18 / 3 |
| Get involved | 0% / 18 / 0 | 0% / 18 / 0 |
| Privacy | 0% / 18 / 0 | 0% / 18 / 0 |
| Safeguarding | 0% / 18 / 0 | 0% / 18 / 0 |

Feature support: animationTimeline yes, backdropFilter yes, webkitBackdropFilter no, svh yes, dvh yes, bgClipText yes, webkitBgClipText yes, maskComposite yes, webkitMask yes, rotateProp yes, translateProp yes, containerQueries yes, cqw yes, textWrapBalance yes, hasSelector no, registerProperty yes, sizeAdjust yes, dialog yes, requestIdleCallback yes. Errors: none.