# Manage the published AdSquirrel site in RankDesk

The website in RankDesk is `https://www.adsquirrel.in/`. Audits fetch that live domain. The connector runs on your machine and publishes through the existing GitHub repository. Vercel builds automatically after each push to the production branch.

## Set up the local connector

1. Confirm you can push to `origin main` from the AdSquirrel checkout. Use the Git account that already publishes changes to the site.
2. Create an ignored `.env.development.local` file in AdSquirrel and set these variables. Generate a private random key of at least 32 characters.

~~~dotenv
RANKDESK_CONNECTOR_KEY=replace-with-a-private-random-key
RANKDESK_GIT_PUBLISH=true
RANKDESK_GIT_BRANCH=main
RANKDESK_SITE_URL=https://www.adsquirrel.in
~~~

3. Set `ALLOW_LOCAL_CONNECTORS=true` in RankDesk's `.env` and restart RankDesk. Run `npm run dev -- --port 4322` from AdSquirrel and keep it running while you use the connector. Use the port Astro prints if it selects another one.
4. Add **AdSquirrel** in RankDesk with website URL `https://www.adsquirrel.in/`, connector endpoint `http://127.0.0.1:4322/api/rankdesk.json?rest_route=/rankdesk/v1`, and the key from step 2.

## Publish or edit SEO metadata

RankDesk articles appear under **Guides**. The connector commits only `src/data/rankdesk-content.json` to the GitHub branch that Vercel deploys. It builds each commit from the latest remote revision using a separate Git index, so it leaves your working files and staged changes intact. Pull from `origin main` before making subsequent manual changes in the checkout.

If RankDesk says a change was pushed and is waiting for deployment, wait for Vercel to finish and retry the same action. RankDesk confirms the change against the published URL. Publishing the same draft twice reuses its original guide. Clearing metadata fields restores the site's default title or description. Search analytics require a separate Google Search Console connection in RankDesk.

For a preview-only connector, omit `RANKDESK_GIT_PUBLISH` and use the localhost URL as the website URL. Preview changes stay in the ignored `src/data/rankdesk.local.json` file.
