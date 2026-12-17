import { guidesForRequest, managedGuides } from './rankdesk-content.mjs';
import { guidePath } from './guides.mjs';
import { SITE } from './site.mjs';

export async function GET() {
  const staticSlugs = new Set(managedGuides().map(guide => guide.slug));
  const entries = (await guidesForRequest()).filter(guide => !staticSlugs.has(guide.slug)).map(guide =>
    '<url><loc>' + SITE.url + guidePath(guide) + '</loc><lastmod>' + guide.dateModified + '</lastmod></url>',
  );
  return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + entries.join('') + '</urlset>', {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}
