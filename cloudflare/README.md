# Deploying the rebuilt SLN site

Deploy only with Alex's explicit go-ahead. This replaces the live site at studentleadershipnetwork.co.uk.

Since 2026-12-16 the Worker is connected to this repository (Cloudflare > sln-website > Settings > Builds), so a push to
`main` builds and publishes the site. Treat a push to `main` as a deploy. The manual steps below still work.

The Worker (`sln-website`), domain and D1 database (`sln-forms`) are the same ones the live site uses
(`~/Desktop/SLN/Claude/sln-website-v2/cloudflare`). A deploy from here swaps the site in place:
- form submissions keep going to the same database;
- `/admin/submissions` keeps working, because its password is a secret stored on the Worker;
- old addresses (/about.html, /team.html, /join.html and so on) redirect to their new homes.

    cd ~/sln-website-reconstruction/cloudflare
    npm install          # once: installs wrangler
    npx wrangler login   # once, if not signed in (Cloudflare account used for the live site)
    npm run deploy       # builds ../site, deploys, then pings IndexNow

To go back to the old site, run `npm run deploy` in `sln-website-v2/cloudflare`.
