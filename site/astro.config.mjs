import { defineConfig } from 'astro/config';

// Static site. Every route is pre-rendered to HTML at build time.
export default defineConfig({
  site: 'https://studentleadershipnetwork.co.uk',
  trailingSlash: 'never',
  build: { format: 'file' },
  compressHTML: true,
  devToolbar: { enabled: false },
});
