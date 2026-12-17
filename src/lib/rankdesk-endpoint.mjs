import { createHash, timingSafeEqual } from 'node:crypto';
import { rename, writeFile } from 'node:fs/promises';
import { guides, guidePath } from './guides.mjs';
import { localContentFile, managedContent } from './rankdesk-content.mjs';
import { liveStorageAvailable, readStored, updateStored } from './rankdesk-storage.mjs';
import { SITE } from './site.mjs';

const PAGE_SIZE = 30;
const MAX_CONTENT_SIZE = 900_000;
const existingGuideSlugs = new Set(guides.map(guide => guide.slug));
const existingTitles = new Map(guides.map(guide => [guidePath(guide), guide.title]));
const fail = (status, message) => Object.assign(new Error(message), { status });
const sha256 = value => createHash('sha256').update(value).digest();
const pageId = path => sha256(path).toString('hex').slice(0, 32);
let localWrite = Promise.resolve();

function respond(data, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' } });
}

function configuredSite(request) {
  return new URL('/', import.meta.env.DEV ? request.url : SITE.url).href;
}

function encodeContent(content) {
  const json = JSON.stringify(content, null, 2) + '\n';
  if (Buffer.byteLength(json) > MAX_CONTENT_SIZE) {
    throw fail(413, 'The managed content file has reached 900 KB. Archive content before adding more.');
  }
  return json;
}

async function changeSource(section, mutate) {
  if (liveStorageAvailable()) return updateStored(section, managedContent()[section], mutate);
  const job = localWrite.then(async () => {
    const content = structuredClone(managedContent());
    const result = mutate(content[section]);
    if (result.changed) {
      await writeFile(localContentFile + '.tmp', encodeContent(content), 'utf8');
      await rename(localContentFile + '.tmp', localContentFile);
    }
    return result;
  });
  localWrite = job.catch(() => {});
  return job;
}

async function readSource(section) {
  const fallback = managedContent()[section];
  return liveStorageAvailable() ? readStored(section, fallback) : fallback;
}

async function pagePaths(content) {
  const { sitemapEntries } = await import('./catalog.mjs');
  return new Set([...sitemapEntries.map(entry => entry.path), ...content.articles.map(article => guidePath(article))]);
}

async function listPages(content, site, page) {
  const start = (page - 1) * PAGE_SIZE;
  const paths = [...await pagePaths(content)];
  const articles = new Map(content.articles.map(article => [guidePath(article), article]));
  return {
    pages: paths.slice(start, start + PAGE_SIZE).map(path => {
      const article = articles.get(path);
      const override = content.metadata[path];
      return {
        id: pageId(path), url: new URL(path, site).href,
        title: article?.title || existingTitles.get(path) || (path === '/' ? 'AdSquirrel home' : path.split('/').filter(Boolean).map(part => part.replaceAll('-', ' ')).join(' / ')),
        metaTitle: override?.title || '',
        metaDescription: override?.description || article?.description || '',
      };
    }),
    hasMore: start + PAGE_SIZE < paths.length,
  };
}

async function jsonBody(request) {
  if (!/^application\/json(?:;|$)/i.test(request.headers.get('content-type') || '')) {
    throw fail(415, 'Use an application/json request body.');
  }
  const reader = request.body?.getReader();
  if (!reader) throw fail(400, 'A JSON request body is required.');
  const chunks = [];
  let length = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > 1_800_000) {
      await reader.cancel();
      throw fail(413, 'The request body is too large.');
    }
    chunks.push(value);
  }
  try {
    const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error();
    return body;
  } catch { throw fail(400, 'Send a valid JSON object.'); }
}

function field(value, length, label) {
  if (typeof value !== 'string' || value.length > length) throw fail(400, label + ' must be text of up to ' + length + ' characters.');
  return value.trim();
}

async function publish(request, site) {
  const body = await jsonBody(request);
  const id = field(body.requestId, 72, 'Request ID');
  if (!/^[a-zA-Z0-9_-]{12,72}$/.test(id)) throw fail(400, 'Enter a valid publishing request ID.');
  const title = field(body.title, 200, 'Title');
  const description = field(body.description ?? '', 500, 'Description');
  const { default: sanitizeHtml } = await import('sanitize-html');
  const html = sanitizeHtml(field(body.html, 850_000, 'Article HTML'), { transformTags: { h1: 'h2' } });
  const slugSource = field(body.slug || title, 200, 'Slug');
  const slug = slugSource.normalize('NFKD').replace(/\p{Mark}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 120).replace(/^-+|-+$/g, '') ||
    'article-' + sha256(id).toString('hex').slice(0, 10);
  if (!title || !html.trim()) throw fail(400, 'An article needs a title and publishable content.');
  const result = await changeSource('articles', articles => {
    const existing = articles.find(article => article.id === id);
    if (existing) return { article: existing, changed: false };
    if (existingGuideSlugs.has(slug) || articles.some(article => article.slug === slug)) {
      throw fail(409, 'This guide slug is already in use. Choose a different slug.');
    }
    const datePublished = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date());
    const article = { id, slug, title, description, html, datePublished };
    articles.push(article);
    return { article, changed: true };
  });
  const path = guidePath(result.article);
  const url = new URL(path, site).href;
  return respond({ id, status: 'published', url }, result.changed ? 201 : 200);
}

async function manageArticle(request, site, id) {
  const body = await jsonBody(request);
  if (body.requestId !== id) throw fail(404, 'RankDesk article not found.');
  if (request.method === 'DELETE') {
    await changeSource('articles', articles => {
      const index = articles.findIndex(article => article.id === id);
      if (index < 0) return { changed: false };
      articles.splice(index, 1);
      return { changed: true };
    });
    return respond({ id, status: 'deleted' });
  }
  const title = field(body.title, 200, 'Title');
  const description = field(body.description ?? '', 500, 'Description');
  const { default: sanitizeHtml } = await import('sanitize-html');
  const html = sanitizeHtml(field(body.html, 850_000, 'Article HTML'), { transformTags: { h1: 'h2' } });
  if (!title || !html.trim()) throw fail(400, 'An article needs a title and publishable content.');
  const { article } = await changeSource('articles', articles => {
    const article = articles.find(entry => entry.id === id);
    if (!article) throw fail(404, 'RankDesk article not found.');
    const changed = article.title !== title || article.description !== description || article.html !== html;
    if (changed) Object.assign(article, { title, description, html, dateModified: new Date().toISOString().slice(0, 10) });
    return { changed, article };
  });
  return respond({ id, status: 'published', url: new URL(guidePath(article), site).href });
}

async function updateMetadata(request, site, id) {
  const body = await jsonBody(request);
  const title = field(body.title, 160, 'SEO title');
  const description = field(body.description, 500, 'Meta description');
  const articles = await readSource('articles');
  const path = [...await pagePaths({ articles })].find(path => pageId(path) === id);
  if (!path) throw fail(404, 'This page is not in the AdSquirrel indexable route catalog.');
  await changeSource('metadata', metadata => {
    const old = metadata[path];
    if (old?.title === title && old?.description === description) return { changed: false };
    metadata[path] = { title, description };
    return { changed: true };
  });
  return respond({ ok: true, url: new URL(path, site).href });
}

export async function ALL({ request }) {
  try {
    const key = process.env.RANKDESK_CONNECTOR_KEY || (import.meta.env.DEV ? import.meta.env.RANKDESK_CONNECTOR_KEY : '');
    if (!key || key.length < 32) return respond({ message: 'The AdSquirrel connector is disabled.' }, 503);
    const supplied = request.headers.get('x-rankdesk-key');
    if (!supplied || !timingSafeEqual(sha256(supplied), sha256(key))) return respond({ message: 'Invalid RankDesk connector key.' }, 401);
    if (!import.meta.env.DEV && !liveStorageAvailable()) return respond({ message: 'Connect private Vercel Blob storage to enable live publishing.' }, 503);
    const route = new URL(request.url).searchParams.get('rest_route') || '';
    const site = configuredSite(request);
    if (request.method === 'GET' && route === '/rankdesk/v1/health') {
      await readSource('articles');
      return respond({
        protocol: 'rankdesk/v1',
        url: site,
        publishing: {
          mode: 'live', storage: 'ready', blogUrl: new URL('/guides/', site).href,
          articleManagement: true, sitemapUrl: new URL('/sitemap.xml', site).href,
        },
      });
    }
    if (request.method === 'GET' && /^\/rankdesk\/v1\/pages\/[1-9]\d{0,3}$/.test(route)) {
      const [articles, metadata] = await Promise.all([readSource('articles'), readSource('metadata')]);
      return respond(await listPages({ articles, metadata }, site, Number(route.split('/').at(-1))));
    }
    if (request.method === 'POST' && route === '/rankdesk/v1/posts') return await publish(request, site);
    const articleRoute = /^\/rankdesk\/v1\/posts\/([a-zA-Z0-9_-]{12,72})$/.exec(route);
    if (articleRoute && ['PUT', 'DELETE'].includes(request.method)) return await manageArticle(request, site, articleRoute[1]);
    if (request.method === 'POST' && /^\/rankdesk\/v1\/metadata\/[a-f0-9]{32}$/.test(route)) {
      return await updateMetadata(request, site, route.split('/').at(-1));
    }
    return respond({ message: 'Unknown connector route or request method.' }, 404);
  } catch (error) {
    const status = error.status || 502;
    if (!error.status) {
      console.error('RankDesk connector request failed', {
        route: new URL(request.url).searchParams.get('rest_route')?.slice(0, 100),
        name: error.name,
        code: error.code,
        stack: error.stack?.split('\n').slice(1, 5).join('\n'),
      });
    }
    return respond({ message: error.status ? error.message : 'The AdSquirrel connector could not reach or update its content source.' }, status);
  }
}
