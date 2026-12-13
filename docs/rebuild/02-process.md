# Rebuild process

Governed by `01-diagnosis-and-system.md`. Baseline screenshots: `/home/claude/shots/before/` (desktop sections plus full mobile per page). Baseline commit: "baseline from Alex's Mac 2026-12-13 16:35".

## Working environment (for every agent)
- Repo: `/home/claude/sln` (git). Site: `/home/claude/sln/site` (Astro 7).
- Dev server: `http://localhost:4321`. Check with `curl -s -o /dev/null -w "%{http_code}" localhost:4321/`; if it isn't running, start it with `cd /home/claude/sln/site && nohup npx astro dev --port 4321 --host 127.0.0.1 > /tmp/dev.log 2>&1 &`. Dev resizes images on request, so the first loads are slow. That's normal.
- Screenshots: `python3 -I /home/claude/tools/shoot.py http://localhost:4321 <outdir> <page>` writes one image per desktop screen plus a full mobile page. Look at them with the Read tool. **Review your actual rendered output before you call anything done.**
- Design check: `cd /home/claude/sln/site && npm run check:design` (added in phase 1).
- Do not run `npm run build` (it takes four minutes or more, with AVIF). The lead runs it at the end.
- Commit only your own files: `git add <your paths> && git commit -m "<page>: …"`. If `index.lock` exists, wait two seconds and retry. Never commit someone else's files and never reset the repo.
- Every decision goes into a short entry at the end of `docs/rebuild/log.md` (append only): the page, what changed, and why.

## Phase 1: Foundations (one agent, then the lead reviews)
Owns `src/styles/global.css`, `src/components/**`, `src/scripts/dots.ts`, `src/layouts/**`, `src/pages/system.astro` (new, noindex), `package.json` scripts, `tools/check-design.mjs`, and the Project 2030 principles visual.
1. Type classes and new colour tokens in `global.css` exactly as the system specifies.
2. The section library in `src/components/sections/`: Opener, Statement, DotMoment, Numbers, Frame, Split, Rail, List, Close, each with a `ground` prop (`white`, `paper`, `night`) and a minimal API. Visual quality equal to Home and Project 2030 at their best: measure Home's and Project 2030's real spacing and type and use it.
3. Dot engine upgrade (`scripts/dots.ts`): render in the Project 2030 film's look (match its dot size, density, depth shading, colours and drift; read `pages/project-2030.astro`'s inline film script for the reference). Add scenes for the other pages, each with a meaning:
   - `gather`: scattered grey people drift into clusters, clusters link, and blue spreads through the links (Community: people finding each other).
   - `align`: a noisy cloud of dots aligns into ordered rows or a single form, turning blue as it aligns (Advocacy: many voices, one case).
   - `build`: dots assemble into a 3D structure (a lattice or grid volume) layer by layer (Technology: many small parts, one system).
   - `form`: a 3D dot volume (a sphere that resolves into the SLN mark in depth, or a rotating dotted volume like the 2030 opener) for Project 2030's principles section.
   Keep the existing globe, map, network, rings and merge, restyled to the same look. All scenes must be 3D-feeling (perspective, depth size and alpha falloff), reversible on scroll, cheap (no more than about 6k dots, batched paths, paused off-screen), and static under reduced motion.
4. Project 2030 "However big we get, this doesn't change.": replace the flat logo-mark dot formation with the new 3D `form` visual in the opening's style. Touch nothing else on that page.
5. `src/pages/system.astro`: a pattern page showing every component on every ground, plus every dot scene, with `noindex`.
6. `tools/check-design.mjs` plus `npm run check:design` implementing the automated checks. Report per page; exit code 1 on failures. Current pages will fail; that's expected.
7. Screenshot `/system` and Project 2030, review them, fix what's weak, then log and commit.

## Phase 2: Pages (parallel agents, one page each)
Each agent owns **only** its page file (`src/pages/<page>.astro`) and may add images. Shared files are read-only; if a component lacks something, the agent writes the request in `docs/rebuild/requests.md` and works around it in the cleanest way using component props, never with page CSS. The lead merges requests.

For each page the agent must:
1. Read the system document, the briefs (`brief/01`, `02`, `03`) and the page's register entries in `docs/registers.md`, and look at the baseline screenshots of its page plus Home and Project 2030.
2. Write a short plan at the top of its log entry: the page's one-sentence story, the section sequence (component + idea + visual per section), the ground rhythm (three or fewer changes) and the dot moment(s) with what they mean.
3. Rebuild the page from the section library. Keep all approved words and facts (copy from the current page; don't invent facts, figures or quotes). Copy can be cut where sections merge.
4. Pass `npm run check:design` for its page.
5. Screenshot at desktop and mobile, review against the human review checks, iterate at least twice, then log and commit.

Page-specific direction:
- **Branches** (almost approved): keep the structure and content that work (globe section, branch rail, city films, leader blocks, "The work"); remove the system violations (icon circles, dark numbered card rows, the flat scattered dot field, excess black/white flips). Light touch.
- **Community**: keep the Earth opener exactly (photo, words, actions). The rest follows its direction: open, warm and human, with photos as hero frames, plus the `gather` dot moment as the signature. Keep Connie's message and the SimplyMeet section's content. "Life is richer when we share it." must never use `community/pier.webp`.
- **Advocacy**: intellectually confident, editorial. Use `align` as the signature. Remove the mock objects (proof sheet, paper cover, magazine) (DECIDED by Alex 2026-12-13), the doodle clusters and the dark numbered cards. Four priorities as a `List`, research and editorial as `Split`/`Frame` with real photography, debate as a strong typographic `Statement`.
- **Technology**: precise and product-like (Apple and Linear), with `build` as the signature. Products (the SLN app, SimplyMeet, Ori, the agents) presented plainly and accurately: names, what they do, status. DECIDED (Alex 2026-12-13): the agent character renders AND the Ori orb are replaced with Project-2030-style dot representations (each agent a distinct dot figure or mark drawn by the dot engine; Ori as a 3D dot sphere). Do not use the render images anywhere. Remove the padlock and key renders, the "AI" bowl, the glossy icon, and the stacked dark/light flips.
- **Home** (layout approved): keep every section, its order and its layout. Only bring it into the system: tokens and classes instead of literals, and add the dot signature where it strengthens an existing section (for example, the Branches grid's companion or the opener's supporting moment). Don't change the opener photo, the headline or the layout.

## Phase 3: Independent review (a fresh agent that didn't build anything)
Screenshots of all six pages at 1440×900, 1920×1080, 1280×800, 768×1024 and 390×844. Score each page 1–5 on coherence with Project 2030, composition, typography, imagery, dot meaning, rhythm and mobile. List concrete defects (page, section, screen, what's wrong, the fix). Covering the logo: could each page belong to any other nonprofit? Output `docs/rebuild/review.md`. The lead then dispatches fixes.

## Phase 4: Lead
Merge requests, run the build, check the design, take final screenshots, then sync the changed files back to Alex's Mac (into `~/sln-website-reconstruction`), add register entries D93+, and give Alex a before/after for review.
