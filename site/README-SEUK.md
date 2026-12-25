# SLN site, Social Enterprise UK style (copy)

A separate copy of the live SLN site's code (from ~/sln-website-remove-curtis, commit 126f52e), made 25 Dec 2026 at Alex's request: "do a copy of the main site in the style of the social enterprise site. like complete rebuild as close as possible to the social enterprise site", in SLN's colours.

- Not a git checkout. Nothing here can publish. The live site is untouched.
- Preview: `sln-seuk` in ~/.claude/launch.json (builds, then serves; port 4466 or the next free one).
- New: `src/styles/seuk.css` (the whole system), `src/components/Header.astro`, `src/components/Footer.astro`, `src/pages/index.astro`.
- State: home page rebuilt TWICE. First pass kept SLN's own section order in the new look; Alex: "this changed the style, not the layout". Second pass follows the reference home page's own layout section for section (centred opener, statement + ruled figures, six photo cards, dark sliding row, six staggered feature cards, two half blocks, footer). Left off the home page in that pass: both films, the globe, the team faces grid. Inner pages still have their old sections.
- Measurements of the reference: ~/sln27-site/DIRECTION-SEUK.md.
