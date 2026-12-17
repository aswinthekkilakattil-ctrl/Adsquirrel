import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import published from '../data/rankdesk-content.json' with { type: 'json' };
import { liveStorageAvailable, readStored } from './rankdesk-storage.mjs';

export const localContentFile = resolve('src/data/rankdesk.local.json');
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
    dateModified: article.dateModified || article.datePublished,
    services: [],
  }));
}

export async function guidesForRequest() {
  if (!liveStorageAvailable()) return managedGuides();
  const articles = await readStored('articles', published.articles);
  return managedGuides({ articles });
}
