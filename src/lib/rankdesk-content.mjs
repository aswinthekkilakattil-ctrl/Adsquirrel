import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import published from '../data/rankdesk-content.json' with { type: 'json' };

export const localContentFile = resolve('src/data/rankdesk.local.json');
export const managedContentPath = 'src/data/rankdesk-content.json';

export function managedContent() {
  if (import.meta.env?.DEV) {
    try { return JSON.parse(readFileSync(localContentFile, 'utf8')); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  return published;
}

export function managedGuides(content = managedContent()) {
  return content.articles.map(article => ({
    ...article,
    description: article.description || article.title,
    dateModified: article.datePublished,
    services: [],
  }));
}

export function managedPage(content, path) {
  const override = content.metadata[path];
  const article = content.articles.find(article => path === '/guides/' + article.slug + '/');
  const revision = override || article
    ? createHash('sha256').update(JSON.stringify([override, article])).digest('hex')
    : '';
  return { override, revision };
}
