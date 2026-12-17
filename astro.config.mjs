import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

const environment = loadEnv(process.env.NODE_ENV || 'production', process.cwd(), '');
const SSR_COMBINATIONS = (process.env.SSR_COMBINATIONS || environment.SSR_COMBINATIONS) === 'true';
const liveRoutes = process.env.VERCEL === '1' || Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) ||
  process.env.RANKDESK_LIVE_PREVIEW === 'true';
const adapter = SSR_COMBINATIONS || liveRoutes
  ? (await import('@astrojs/vercel')).default(SSR_COMBINATIONS ? {
      isr: { expiration: 86400, exclude: [/^\/guides(?:\/|$)/, '/api/rankdesk.json', '/sitemaps/rankdesk.xml'] },
    } : {})
  : undefined;
let development = false;

export default defineConfig({
  site: process.env.SITE_URL || environment.SITE_URL || 'https://www.adsquirrel.in',
  output: 'static',
  adapter,
  // Preserve the static Sites preview when validating the separate Vercel build.
  outDir: SSR_COMBINATIONS || liveRoutes ? './artifacts/vercel-dist' : './dist',
  cacheDir: SSR_COMBINATIONS || liveRoutes ? './.astro-vercel' : './.astro',
  integrations: [{
    name: 'adsquirrel-combination-rendering',
    hooks: {
      'astro:config:setup': ({ command, injectRoute }) => {
        development = command === 'dev';
        if (development || liveRoutes) {
          injectRoute({ pattern: '/api/rankdesk.json', entrypoint: './src/lib/rankdesk-endpoint.mjs', prerender: false });
        }
        if (liveRoutes) injectRoute({ pattern: '/sitemaps/rankdesk.xml', entrypoint: './src/lib/rankdesk-sitemap.mjs', prerender: false });
      },
      'astro:route:setup': ({ route }) => {
        const component = route.component.replaceAll('\\', '/');
        if (component.endsWith('/locations/[place]/[industry].astro') || component.endsWith('/sitemaps/[page].xml.ts')) {
          route.prerender = !SSR_COMBINATIONS;
        }
        if ((development || liveRoutes) && component.endsWith('/guides/[guide].astro')) route.prerender = false;
        if (liveRoutes && component.endsWith('/guides/index.astro')) route.prerender = false;
      },
    },
  }],
  trailingSlash: 'always',
  compressHTML: true,
  build: { format: 'directory', inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
  vite: {
    // Bundle the sanitizer's CommonJS dependencies into the on-demand publish chunk.
    ssr: { noExternal: [
      'sanitize-html', 'escape-string-regexp', 'htmlparser2', 'is-plain-object', 'launder',
      'postcss', 'nanoid', 'picocolors', 'source-map-js',
    ] },
    build: { cssCodeSplit: true },
    server: { watch: { ignored: ['**/artifacts/**', '**/.vercel/**', '**/.astro-vercel/**', '**/dist/**'] } },
  },
});
