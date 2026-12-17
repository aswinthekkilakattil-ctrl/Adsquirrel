# Connect AdSquirrel to RankDesk

RankDesk can audit AdSquirrel URLs, edit SEO titles and descriptions for pages in the indexable route catalog, and publish articles under **Guides**. Search analytics are configured per site inside RankDesk using an authorized Google Search Console property.

## Local preview

1. Add a random connector key of at least 32 characters to the ignored AdSquirrel file `.env.development.local`. Use `RANKDESK_CONNECTOR_KEY` as the variable name.
2. In the RankDesk project's `.env`, set `ALLOW_LOCAL_CONNECTORS=true` and restart RankDesk.
3. Run `npm run dev -- --port 4321` from the AdSquirrel project directory. If Astro chooses another port, use the address it prints in the terminal.
4. Add a website named **AdSquirrel Local** in RankDesk. Use `http://127.0.0.1:4321/` as the website URL and `http://127.0.0.1:4321/api/rankdesk.json?rest_route=/rankdesk/v1` as the connector endpoint, substituting the printed port if needed. Paste the connector key from step 1.

The connector stores local changes in the ignored file `src/data/rankdesk.local.json`. A local article is immediately visible in the development server. This file stays on your computer and serves as a preview.

## Vercel production

Use a Vercel project connected to the AdSquirrel GitHub repository. For the deployment environment, configure these server-side variables and deploy the branch that contains the connector.

| Variable | Value |
| --- | --- |
| RANKDESK_CONNECTOR_ENABLED | true |
| RANKDESK_CONNECTOR_KEY | A new random key of at least 32 characters, separate from the local key |
| RANKDESK_GITHUB_REPO | aswinthekkilakattil-ctrl/Adsquirrel |
| RANKDESK_GITHUB_BRANCH | The branch that deploys to this Vercel environment, usually main |
| RANKDESK_GITHUB_TOKEN | A fine-grained GitHub token limited to AdSquirrel, with Contents read and write access |
| SITE_URL | https://www.adsquirrel.in |

For staging, set the site URL to the exact staging origin and use a separate branch and key. If your production branch requires pull requests, configure a deployment branch that accepts the connector's commits or use a separately approved publishing workflow. [GitHub file permissions and updates](https://docs.github.com/en/rest/repos/contents) · [Astro server endpoints](https://docs.astro.build/en/guides/endpoints/#server-endpoints-api-routes)

Add a second website in RankDesk named **AdSquirrel Production**:

- Website URL: `https://www.adsquirrel.in/`
- Connector endpoint: `https://www.adsquirrel.in/api/rankdesk.json?rest_route=/rankdesk/v1`
- API key: the production value of `RANKDESK_CONNECTOR_KEY`

The connector commits updates only to `src/data/rankdesk-content.json`. Vercel then rebuilds from GitHub. If RankDesk says the change was saved and is waiting for deployment, keep the same draft or metadata values and retry once the Vercel build has succeeded. The connector confirms the rendered page before returning success. A retry with the same article ID reuses the original published guide.

In RankDesk, the page metadata fields are overrides. Clearing an override restores AdSquirrel's default title or description. For a RankDesk article, the default description comes from its publish form. The managed file has a 900 KB limit so GitHub can return its content and revision together.
