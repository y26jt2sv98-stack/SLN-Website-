import { defineConfig } from 'astro/config';

// Static site. Every route is pre-rendered to HTML at build time.
export default defineConfig({
  site: 'https://studentleadershipnetwork.co.uk',
  trailingSlash: 'never',
  compressHTML: true,
  // CSS goes inside each page, so nothing has to download before the page (and its header photo) can draw.
  build: { format: 'file', inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
});
