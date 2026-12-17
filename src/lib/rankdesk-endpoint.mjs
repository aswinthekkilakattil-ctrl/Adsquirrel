import { createHash, timingSafeEqual } from 'node:crypto';
import { rename, writeFile } from 'node:fs/promises';
import sanitizeHtml from 'sanitize-html';
import { sitemapEntries } from './catalog.mjs';
import { guides, guidePath } from './guides.mjs';
import { localContentFile, managedContent, managedContentPath, managedPage } from './rankdesk-content.mjs';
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

function configuredSite(request) {
  const configured = environment('RANKDESK_SITE_URL') || (import.meta.env.DEV ? new URL(request.url).origin : SITE.url);
  return new URL('/', configured).href;
}

function githubSettings() {
  const repo = environment('RANKDESK_GITHUB_REPO');
  const branch = environment('RANKDESK_GITHUB_BRANCH') || 'main';
  const token = environment('RANKDESK_GITHUB_TOKEN');
  if (!token || !/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(repo || '')) {
    throw fail(503, 'Configure the RankDesk GitHub repository and server-side token in Vercel.');
  }
  return { url: 'https://api.github.com/repos/' + repo + '/contents/' + managedContentPath, branch, token };
}

async function githubRequest(settings, method, body) {
  const target = method === 'GET' ? settings.url + '?ref=' + encodeURIComponent(settings.branch) : settings.url;
  const response = await fetch(target, {
    method, redirect: 'error', signal: AbortSignal.timeout(4500),
    headers: {
      Authorization: 'Bearer ' + settings.token,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (response.status === 409) throw fail(409, 'The source file changed during this request. Retry the same action.');
  if (!response.ok) throw fail(502, 'GitHub rejected the connector request (HTTP ' + response.status + '). Check repository permissions and branch settings.');
  return response.json();
}

async function readSource(settings) {
  const file = await githubRequest(settings, 'GET');
  if (file.encoding !== 'base64' || typeof file.sha !== 'string' || typeof file.content !== 'string') {
    throw fail(502, 'GitHub did not return the managed content file. Check its size and repository settings.');
  }
  return { content: JSON.parse(Buffer.from(file.content, 'base64').toString('utf8')), sha: file.sha };
}

function encodeContent(content) {
  const json = JSON.stringify(content, null, 2) + '\n';
  if (Buffer.byteLength(json) > MAX_CONTENT_SIZE) {
    throw fail(413, 'The managed content file has reached 900 KB. Archive content before adding more.');
  }
  return json;
}

async function changeSource(settings, message, mutate) {
  if (import.meta.env.DEV) {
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
  const { content, sha } = await readSource(settings);
  const result = mutate(content);
  if (result.changed) {
    await githubRequest(settings, 'PUT', {
      message, branch: settings.branch, sha, content: Buffer.from(encodeContent(content)).toString('base64'),
    });
  }
  return { ...result, content };
}

async function confirmDeployment(url, revision) {
  if (import.meta.env.DEV) return;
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

async function publish(request, site, settings) {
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
  const result = await changeSource(settings, 'Publish guide from RankDesk: ' + slug, content => {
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
  await confirmDeployment(url, managedPage(result.content, path).revision);
  return respond({ id, status: 'published', url }, result.changed ? 201 : 200);
}

async function updateMetadata(request, site, settings, id) {
  const body = await jsonBody(request);
  const title = field(body.title, 160, 'SEO title');
  const description = field(body.description, 500, 'Meta description');
  const result = await changeSource(settings, 'Update page metadata from RankDesk: ' + id, content => {
    const path = [...pagePaths(content)].find(path => pageId(path) === id);
    if (!path) throw fail(404, 'This page is not in the AdSquirrel indexable route catalog.');
    const old = content.metadata[path];
    if (old?.title === title && old?.description === description) return { path, changed: false };
    content.metadata[path] = { title, description };
    return { path, changed: true };
  });
  const url = new URL(result.path, site).href;
  await confirmDeployment(url, managedPage(result.content, result.path).revision);
  return respond({ ok: true, url });
}

export async function ALL({ request }) {
  try {
    const key = environment('RANKDESK_CONNECTOR_KEY');
    if (!key || key.length < 32) return respond({ message: 'The AdSquirrel connector is disabled.' }, 503);
    const supplied = request.headers.get('x-rankdesk-key');
    if (!supplied || !timingSafeEqual(sha256(supplied), sha256(key))) return respond({ message: 'Invalid RankDesk connector key.' }, 401);
    const route = new URL(request.url).searchParams.get('rest_route') || '';
    const site = configuredSite(request);
    const settings = import.meta.env.DEV ? undefined : githubSettings();
    if (request.method === 'GET' && route === '/rankdesk/v1/health') return respond({ protocol: 'rankdesk/v1', url: site });
    if (request.method === 'GET' && /^\/rankdesk\/v1\/pages\/[1-9]\d{0,3}$/.test(route)) {
      const source = import.meta.env.DEV ? managedContent() : (await readSource(settings)).content;
      return respond(listPages(source, site, Number(route.split('/').at(-1))));
    }
    if (request.method === 'POST' && route === '/rankdesk/v1/posts') return await publish(request, site, settings);
    if (request.method === 'POST' && /^\/rankdesk\/v1\/metadata\/[a-f0-9]{32}$/.test(route)) {
      return await updateMetadata(request, site, settings, route.split('/').at(-1));
    }
    return respond({ message: 'Unknown connector route or request method.' }, 404);
  } catch (error) {
    const status = error.status || 502;
    return respond({ message: error.status ? error.message : 'The AdSquirrel connector could not reach or update its content source.' }, status);
  }
}
