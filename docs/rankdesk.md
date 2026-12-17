# Manage live AdSquirrel from RankDesk

RankDesk sends articles and SEO metadata directly to the authenticated API at `www.adsquirrel.in`. The site stores them in private Vercel Blob storage and reads them when serving visitors. The code needs an initial Vercel deployment. Later content changes take effect on the running site without a Git commit, rebuild, or local AdSquirrel process.

## Activate the production connector once

1. In the Vercel project serving `www.adsquirrel.in`, create or connect a **private Blob store** for **Production**. Vercel provides `BLOB_STORE_ID` and OIDC credentials, or a `BLOB_READ_WRITE_TOKEN` for a token-based store. [Vercel Blob setup](https://vercel.com/changelog/vercel-blob-now-supports-oidc-authentication)
2. Add `RANKDESK_CONNECTOR_KEY` as a **Production** secret. Generate a random value with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Keep the value in Vercel and RankDesk.
3. Deploy the current `main` once after saving the settings. In RankDesk, open **Websites → AdSquirrel → Update connection** and enter the connector endpoint and secret. This keeps the existing site's audit history and drafts. If the site has yet to be added, use **Connect website** first.

| Setting | Value |
| --- | --- |
| Website URL | `https://www.adsquirrel.in/` |
| Connector endpoint | `https://www.adsquirrel.in/api/rankdesk.json?rest_route=/rankdesk/v1` |
| Connector API key | The production `RANKDESK_CONNECTOR_KEY` value |

## Publish or edit metadata

Published articles appear under **Guides** and are included in the live sitemap at `/sitemaps/rankdesk.xml`. The connector reuses the article URL when RankDesk retries the same draft. Metadata changes override the title, description, and matching social tags for the selected page. Clear an override to restore the site's default text. Search analytics use a separate Google Search Console connection.

A health response of 503 means the production connector has yet to receive its key or Blob storage configuration. A 401 means the connector is present and requires the correct key.

## Local development

An ignored `.env.development.local` with `RANKDESK_CONNECTOR_KEY` enables the development endpoint. Without a Blob token, local preview changes are stored in `src/data/rankdesk.local.json` and use the development site's localhost URL. Use separate keys for development and production.
