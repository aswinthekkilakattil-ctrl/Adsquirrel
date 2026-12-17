import { next } from '@vercel/edge';
import { liveStorageAvailable, readStored } from './src/lib/rankdesk-storage.mjs';

export const config = {
  runtime: 'nodejs',
  matcher: ['/geo.json', '/((?!api/|_astro/|fonts/|images/|sitemaps/|.*\\.).*)'],
};
const sourceHeader = 'x-adsquirrel-original-page';
const escapeHtml = value => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

function geo(request) {
  // These approximate visitor locations come from headers provided by Vercel.
  const header = (name) => {
    const value = request.headers.get(name);
    try { return value ? decodeURIComponent(value) : ''; } catch { return value || ''; }
  };
  return new Response(JSON.stringify({ country: header('x-vercel-ip-country'), region: header('x-vercel-ip-country-region'), city: header('x-vercel-ip-city') }), {
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' },
  });
}

export function applySeoMetadata(html, { title, description }) {
  return html.replace(/<head(?:\s[^>]*)?>[\s\S]*?<\/head>/i, head => {
    const meta = (attribute, name, value) =>
      new RegExp('(<meta\\s+' + attribute + '="' + name + '"\\s+content=")[^"]*(")', 'ig');
    if (title) {
      const escaped = escapeHtml(title);
      head = head.replace(/(<title>)[\s\S]*?(<\/title>)/i, (_, start, end) => start + escaped + end);
      head = head.replace(meta('property', 'og:title'), (_, start, end) => start + escaped + end);
      head = head.replace(meta('name', 'twitter:title'), (_, start, end) => start + escaped + end);
    }
    if (description) {
      const escaped = escapeHtml(description);
      head = head.replace(meta('name', 'description'), (_, start, end) => start + escaped + end);
      head = head.replace(meta('property', 'og:description'), (_, start, end) => start + escaped + end);
      head = head.replace(meta('name', 'twitter:description'), (_, start, end) => start + escaped + end);
    }
    return head;
  });
}

export default async function middleware(request) {
  const url = new URL(request.url);
  if (url.pathname === '/geo.json') return geo(request);
  if (request.method !== 'GET' || request.headers.has(sourceHeader) || !liveStorageAvailable() ||
      !/^\/(?:[a-z0-9-]+\/)*$/.test(url.pathname)) return next();
  try {
    const site = new URL(process.env.SITE_URL || 'https://www.adsquirrel.in');
    if (site.origin !== url.origin) return next();
    const overrides = await readStored('metadata', {});
    const override = overrides[url.pathname];
    if (!override?.title && !override?.description) return next();
    // Only the public original HTML is fetched here. This header prevents recursion.
    const original = await fetch(url, {
      headers: { [sourceHeader]: '1' }, redirect: 'manual', signal: AbortSignal.timeout(2500),
    });
    if (!original.ok || !original.headers.get('content-type')?.startsWith('text/html')) return next();
    const headers = new Headers(original.headers);
    for (const header of ['content-encoding', 'content-length', 'etag', 'last-modified', 'vercel-cdn-cache-control', 'cdn-cache-control']) headers.delete(header);
    headers.set('Cache-Control', 'no-store');
    return new Response(applySeoMetadata(await original.text(), override), { status: original.status, headers });
  } catch {
    return next();
  }
}
