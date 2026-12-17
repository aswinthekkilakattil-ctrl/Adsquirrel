import { createHash, timingSafeEqual } from 'node:crypto';
import { rename, writeFile } from 'node:fs/promises';
import sanitizeHtml from 'sanitize-html';
import { sitemapEntries } from './catalog.mjs';
import { guides, guidePath } from './guides.mjs';
import { localContentFile, managedContent, managedPage } from './rankdesk-content.mjs';
import { gitPublisher } from './rankdesk-git.mjs';
import { SITE } from './site.mjs';

const PAGE_SIZE = 30;
const MAX_CONTENT_SIZE = 900_000;
const routes = [...new Set(sitemapEntries.map(entry => entry.path))];
const existingGuideSlugs = new Set(guides.map(guide => guide.slug));
const existingTitles = new Map(guides.map(guide => [guidePath(guide), guide.title]));
const fail = (status, message) => Object.assign(new Error(message), { status });
const sha256 = value => createHash('sha256').update(value).digest();
const pageId = path => sha256(path).toString('hex').slice(0, 32);
const environment = name => process.env[name] || import.meta.env[name];
let localWrite = Promise.resolve();

function respond(data, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' } });
}

function configuredSite(request, publisher) {
  if (publisher) {
    const target = new URL(environment('RANKDESK_SITE_URL') || SITE.url);
    if (target.protocol !== 'https:' || target.username || target.password) throw fail(503, 'Set RANKDESK_SITE_URL to the public HTTPS website.');
    return new URL('/', target).href;
  }
  return new URL('/', request.url).href;
}

function encodeContent(content) {
  const json = JSON.stringify(content, null, 2) + '\n';
  if (Buffer.byteLength(json) > MAX_CONTENT_SIZE) {
    throw fail(413, 'The managed content file has reached 900 KB. Archive content before adding more.');
  }
  return json;
}

async function changeSource(publisher, message, mutate) {
  if (!publisher) {
    const job = localWrite.then(async () => {
      const content = structuredClone(managedContent());
      const result = mutate(content);
      if (result.changed) {
        await writeFile(localContentFile + '.tmp', encodeContent(content), 'utf8');
        await rename(localContentFile + '.tmp', localContentFile);
      }
      return { ...result, content };
    });
    localWrite = job.catch(() => {});
    return job;
  }
  const { content, base } = await publisher.read();
  const result = mutate(content);
  if (result.changed) await publisher.write(base, encodeContent(content), message);
  return { ...result, content };
}

async function confirmDeployment(url, revision) {
  try {
    const check = new URL(url);
    check.searchParams.set('rankdesk-preview', revision);
    const response = await fetch(check, { redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(2000) });
    if (response.ok && (await response.text()).includes('name="adsquirrel-content-revision" content="' + revision + '"')) return;
  } catch { /* The deployment may still be building. */ }
  throw fail(409, 'Saved to GitHub. Once Vercel deploys the change, retry the same action in RankDesk to confirm it is live.');
}

function pagePaths(content) {
  return new Set([...routes, ...content.articles.map(article => guidePath(article))]);
}

function listPages(content, site, page) {
  const start = (page - 1) * PAGE_SIZE;
  const paths = [...pagePaths(content)];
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

async function publish(request, site, publisher) {
  const body = await jsonBody(request);
  const id = field(body.requestId, 72, 'Request ID');
  if (!/^[a-zA-Z0-9_-]{12,72}$/.test(id)) throw fail(400, 'Enter a valid publishing request ID.');
  const title = field(body.title, 200, 'Title');
  const description = field(body.description ?? '', 500, 'Description');
  const html = sanitizeHtml(field(body.html, 850_000, 'Article HTML'));
  const slugSource = field(body.slug || title, 200, 'Slug');
  const slug = slugSource.normalize('NFKD').replace(/\p{Mark}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 120).replace(/^-+|-+$/g, '') ||
    'article-' + sha256(id).toString('hex').slice(0, 10);
  if (!title || !html.trim()) throw fail(400, 'An article needs a title and publishable content.');
  const result = await changeSource(publisher, 'Publish guide from RankDesk: ' + slug, content => {
    const existing = content.articles.find(article => article.id === id);
    if (existing) return { article: existing, changed: false };
    if (existingGuideSlugs.has(slug) || content.articles.some(article => article.slug === slug)) {
      throw fail(409, 'This guide slug is already in use. Choose a different slug.');
    }
    const datePublished = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date());
    const article = { id, slug, title, description, html, datePublished };
    content.articles.push(article);
    return { article, changed: true };
  });
  const path = guidePath(result.article);
  const url = new URL(path, site).href;
  if (publisher) await confirmDeployment(url, managedPage(result.content, path).revision);
  return respond({ id, status: 'published', url }, result.changed ? 201 : 200);
}

async function updateMetadata(request, site, publisher, id) {
  const body = await jsonBody(request);
  const title = field(body.title, 160, 'SEO title');
  const description = field(body.description, 500, 'Meta description');
  const result = await changeSource(publisher, 'Update page metadata from RankDesk: ' + id, content => {
    const path = [...pagePaths(content)].find(path => pageId(path) === id);
    if (!path) throw fail(404, 'This page is not in the AdSquirrel indexable route catalog.');
    const old = content.metadata[path];
    if (old?.title === title && old?.description === description) return { path, changed: false };
    content.metadata[path] = { title, description };
    return { path, changed: true };
  });
  const url = new URL(result.path, site).href;
  if (publisher) await confirmDeployment(url, managedPage(result.content, result.path).revision);
  return respond({ ok: true, url });
}

export async function ALL({ request }) {
  try {
    const key = environment('RANKDESK_CONNECTOR_KEY');
    if (!key || key.length < 32) return respond({ message: 'The AdSquirrel connector is disabled.' }, 503);
    const supplied = request.headers.get('x-rankdesk-key');
    if (!supplied || !timingSafeEqual(sha256(supplied), sha256(key))) return respond({ message: 'Invalid RankDesk connector key.' }, 401);
    const route = new URL(request.url).searchParams.get('rest_route') || '';
    const publisher = environment('RANKDESK_GIT_PUBLISH') === 'true'
      ? gitPublisher(environment('RANKDESK_GIT_BRANCH') || 'main')
      : undefined;
    const site = configuredSite(request, publisher);
    if (request.method === 'GET' && route === '/rankdesk/v1/health') return respond({ protocol: 'rankdesk/v1', url: site });
    if (request.method === 'GET' && /^\/rankdesk\/v1\/pages\/[1-9]\d{0,3}$/.test(route)) {
      const source = publisher ? (await publisher.read()).content : managedContent();
      return respond(listPages(source, site, Number(route.split('/').at(-1))));
    }
    if (request.method === 'POST' && route === '/rankdesk/v1/posts') return await publish(request, site, publisher);
    if (request.method === 'POST' && /^\/rankdesk\/v1\/metadata\/[a-f0-9]{32}$/.test(route)) {
      return await updateMetadata(request, site, publisher, route.split('/').at(-1));
    }
    return respond({ message: 'Unknown connector route or request method.' }, 404);
  } catch (error) {
    const status = error.status || 502;
    return respond({ message: error.status ? error.message : 'The AdSquirrel connector could not reach or update its content source.' }, status);
  }
}
