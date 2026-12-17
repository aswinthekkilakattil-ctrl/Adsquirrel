import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

const environment = loadEnv(process.env.NODE_ENV || 'production', process.cwd(), '');
const SSR_COMBINATIONS = (process.env.SSR_COMBINATIONS || environment.SSR_COMBINATIONS) === 'true';
const rankdeskEnabled = (process.env.RANKDESK_CONNECTOR_ENABLED || environment.RANKDESK_CONNECTOR_ENABLED) === 'true';
const serverBuild = SSR_COMBINATIONS || rankdeskEnabled;
const adapter = serverBuild
  ? (await import('@astrojs/vercel')).default(SSR_COMBINATIONS ? { isr: {
      expiration: 86400, exclude: ['/api/rankdesk.json'],
    } } : {})
  : undefined;
let development = false;

export default defineConfig({
  site: process.env.SITE_URL || environment.SITE_URL || 'https://www.adsquirrel.in',
  output: 'static',
  adapter,
  // Preserve the static Sites preview when validating the separate Vercel build.
  outDir: serverBuild ? './artifacts/vercel-dist' : './dist',
  cacheDir: serverBuild ? './.astro-vercel' : './.astro',
  integrations: [{
    name: 'adsquirrel-combination-rendering',
    hooks: {
      'astro:config:setup': ({ command, injectRoute }) => {
        development = command === 'dev';
        if (development || rankdeskEnabled) {
          injectRoute({ pattern: '/api/rankdesk.json', entrypoint: './src/lib/rankdesk-endpoint.mjs', prerender: false });
        }
      },
      'astro:route:setup': ({ route }) => {
        const component = route.component.replaceAll('\\', '/');
        if (component.endsWith('/locations/[place]/[industry].astro') || component.endsWith('/sitemaps/[page].xml.ts')) {
          route.prerender = !SSR_COMBINATIONS;
        }
        if (development && component.endsWith('/guides/[guide].astro')) route.prerender = false;
      },
    },
  }],
  trailingSlash: 'always',
  compressHTML: true,
  build: { format: 'directory', inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
  vite: {
    build: { cssCodeSplit: true },
    server: { watch: { ignored: ['**/artifacts/**', '**/.vercel/**', '**/.astro-vercel/**', '**/dist/**'] } },
  },
});
