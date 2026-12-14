# Prompt: make the SLN website extremely smooth in every browser

Copy everything below the line into a new session.

---

You are working on the Student Leadership Network website in ~/sln-website-reconstruction. The site is built with Astro in `site/` and deployed with a Cloudflare Worker from `cloudflare/`. It is live at studentleadershipnetwork.co.uk.

**Goal:** the site must feel extremely slick, Apple-level smooth, in every browser people use. That means Chrome, Safari, Firefox and Edge on Mac and Windows, Safari and Chrome on iPhone, and Chrome on Android. Scrolling, page loads, menus, films, animations and every tap or click must never stutter, jump, flash or lag.

## Standard (measure, don't guess)

1. **Frame rate:** scrolling every page top to bottom, with a mouse wheel, a trackpad and touch, holds 60 fps, or 120 fps on ProMotion screens. Allow no more than 1% dropped frames and no single frame over 50 ms.
   - Measure with real input in a visible browser that uses the graphics card (Chrome DevTools Performance with a trace, frame rendering stats on, and the "Frames" track).
   - Headless tests miss graphics-card stalls, so they are not enough.
2. **Loading:**
   - Header photos and headline text appear in under 1 s on throttled fast 4G (LCP).
   - No layout shift: CLS = 0.
   - Nothing blinks black or white.
   - Fonts never swap visibly.
3. **Responsiveness:** every click or tap responds within 100 ms (INP).
   - No invisible layer ever blocks a tap.
   - Menus never lock scrolling after they close.
   - The Back and Forward buttons restore a working page.
4. **Coverage:** test at 375, 390, 768, 1024, 1280, 1440 and 1920 px wide.
   - Check Safari on Mac and iOS specifically, using Xcode's iOS Simulator and Safari Web Inspector.
   - Check Firefox specifically.
   - Test with "reduce motion" switched on as well.

## Find and fix the usual causes

- **Live blur:** `backdrop-filter` on sticky or fixed bars, and any `filter: blur()` or `drop-shadow` that animates or sits over moving content. Replace them with solid or near-solid colours.
- **Scroll-driven animations:** `animation-timeline: view()` and any JavaScript that runs on scroll. Remove them, or keep them only where they animate `transform` or `opacity` on small layers.
  - Safari and Firefox support scroll-driven animations differently, so check each one there.
- **Large painted text effects:** for example `background-clip: text` over gradients or photos, word masks and glowing text. Paint them once rather than every frame.
- **Too many layers:** too many `will-change` declarations or composited layers, oversized layers, or full-screen fixed elements. Check the DevTools Layers panel for memory.
- **Films:** several films must never play at once. Each plays only while on screen. Use small, web-optimised MP4 (H.264) files with a poster image. Load nothing until the film is near the screen.
- **Canvas and WebGL work (globes, fibre):**
  - Cap pixel ratio at 1.5 on phones.
  - Pause when off screen or when the tab is hidden.
  - Split set-up into small steps so no single task runs over 50 ms.
  - Never run two canvases when one will do.
- **Images:**
  - Use the right size for each screen width, in AVIF or WebP, decoded off the main thread (`decoding="async"`).
  - Give width and height to avoid layout shift.
  - Use a blurred preview behind header photos.
  - Load nothing below the fold before the header.
- **Heavy work on load:**
  - Watch for long tasks in the first second and for large JavaScript bundles.
  - Inline only the CSS the page needs.
  - Run no script that waits for something below the fold.
- **Smooth scrolling and anchor jumps:**
  - Use `scroll-behavior: smooth` only where it is wanted.
  - Make no scroll hijacking or custom scroll libraries.
  - Keep `overscroll-behavior` sensible.
- **Fonts:** self-host them, preload the one weight used above the fold, and use `font-display: optional` or `swap` with a size-matched fallback so nothing jumps.
- **Fixed or sticky elements:** their size must not change during scrolling, for example from the address bar showing and hiding on iPhone. Use `svh` and `dvh` deliberately.
- **Hover and transition effects:** animate only `transform` and `opacity`, never `width`, `height`, `top`, `box-shadow` or `filter`.

## Also fix layout slips

On every page and at every width:

- Headings sit in balance with what's below them, for example the Home "Technology for the public good" title and its image.
- Spacing is even between sections.
- Nothing is too high, too low, overlapping or cut off.
- Compare against apple.com and orgvisor.co.uk for spacing and restraint.

## Rules

- **Content:** keep the content, wording, photos and design decisions as they are. Change how things are built, not what they say or show. Ask before removing a visual feature; offer a lighter version that looks the same instead.
- **Style:** British English. No invented people or statistics. No photo reused. Never recolour photos of people.
- **Forbidden effects:** no scroll-driven effects on Community, no flat dot animations, no slow motion.
- **Deploying:**
  - Do not deploy without Alex's explicit yes. Deploy with `cd cloudflare && npx wrangler deploy`, then `python3 indexnow.py`.
  - Do not commit or push unless asked.
  - Never touch credentials, the `ADMIN_PASSWORD` secret or the D1 database.
- **Proof:** before and after each change, record the numbers above for each page in each browser, and show them in a table.
- **Done means:** every page meets the standard in every browser listed, and the table proves it.
