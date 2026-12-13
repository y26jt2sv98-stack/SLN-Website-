// sitemap.xml: every public page (policies included). Read by search engines and by cloudflare/indexnow.py.
import { org } from '../data/site';
const pages = ['/', '/branches', '/community', '/advocacy', '/project-2030', '/technology', '/leadership', '/get-involved', '/safeguarding', '/privacy'];
export function GET() {
  const today = new Date().toISOString().slice(0, 10);
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
    .map((p) => `  <url><loc>${new URL(p, org.url).href}</loc><lastmod>${today}</lastmod></url>`)
    .join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
