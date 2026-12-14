# AdSquirrel indexing audit

The supplied Search Console summary covers September 13 to December 12, 2026. The repository inventory uses the default static build and the official place index tier. Search Console counts cover URLs Google has observed, while the build inventory covers the URLs the current code generates.

## Indexing rules

| URL group | Rule and reason |
| --- | --- |
| `/locations/<place>/` | `src/lib/indexing.mjs`, `places-core.mjs` and `catalog.mjs` classify 10,567 place records. 2,257 are self-canonical and indexable. 8,245 use `noindex,follow` for low-value or unsupported locality records. 65 alternate records use a canonical link to the preferred same-name place in their district. The 8,310 excluded or alternate records stay available in the directory and are omitted from the sitemap. |
| `/locations/<place>/<industry>/` | The default 110 combinations use indexable places. If the optional full combination mode is enabled, combinations built from excluded or alternate place records use `noindex,follow` and are omitted from the sitemap. |
| `/api/*` and `/geo.json` | Vercel applies `X-Robots-Tag: noindex` to API responses. Routing middleware applies it to the geolocation JSON response. Neither group belongs in the sitemap. |
| Not-found template | `src/pages/404.astro` passes `noindex` to the shared layout. |
| Home, service hubs and details, priority place pages, guides | Indexable with their own canonicals. The audit found no unintended `noindex` on the money URLs requested here. |

`Seo.astro` emits the robots tag and canonical from the shared layout. Astro generates static routes with trailing slashes, and Vercel normalizes slashless requests. The root `robots.txt` references `sitemap.xml` and disallows the unrelated `/cpanel` path. The build check verifies sitemap membership, rendered canonicals, robots directives, and internal link targets. Public URLs additionally checked against production include the homepage, both requested city SEO URLs and the legacy redirects.

## Redirects and canonical alternates

The four explicit Vercel rules cover slash and no-slash versions of `/advertising-company-kerala` (final destination `/`) and `/advertising-agency-kochi` (final destination `/locations/kochi/`). Both legacy pairs are existing permanent redirects. The sitemap and internal-link build checks reject those sources. Slash normalization can add a hop to a slashless request.

Examples of code-defined canonical alternates include `/locations/adoor-taluk/` → `/locations/adoor-pathanamthitta/` and `/locations/aluva-taluk/` → `/locations/aluva-ernakulam/`. The directory now links those entries to the preferred path directly. We cannot establish that these are the two examples in Search Console without the URL-level exports for both report categories.

## City × service duplication review

All 1,215 city × service pages use nine common service templates. Service scope, costs, process, related services and core FAQs repeat within a service. The 94 places with authored local notes have additional town context shared across services. The 41 places below rely on generated geographic context and are the first review candidates. Each slug forms nine URLs of the form `/services/<service>/<slug>/` for `performance-marketing`, `meta-ads`, `google-ads`, `social-media-marketing`, `creative-agency`, `seo`, `branding`, `video-production`, and `website-design`.

**Lower-differentiation set (369 URLs):** cheerachi, chembukkavu, chennur, cheriyappilly, chirakkal-ernakulam, chowara, chullickal, chunkam, edappally-north, friendship-nagar, kakkanad-west, kalikulangara, kazhuthumuttu, kodikuthumala, kongorpilly, koonamthai, kottappuram-thrissur, kunnumpuram-ernakulam, maniyan-thuruth, moolampilly, mulamkuzhi, mulavukadu, pallinada-ernakulam, pathadipalam, pizhala, ponjikkara, puthuvype, shenoys, sonia-nagar, thachudaparambu, thalore, thammanimattam, thampuran-padi, thanikkudam, thekkinezhath, thottakkattukara, thrikkapuram, valiyapanikkan-thuruth, valiyaparambu-thrissur, valummel, vazhappilly.

| Recommendation | Candidate scope |
| --- | --- |
| Keep and enrich | Chalakudy’s SEO, creative, website design and branding pages. Keep the existing Kochi and Thrissur SEO routes and strengthen each with city-specific content. Retain the remaining established city pages pending URL-level search and enquiry data. |
| Consider permanent redirects after approval | Review same-service `edappally-north` → `edappally`, `kakkanad-west` → `kakkanad-ernakulam`, and `thottakkattukara` → `aluva-ernakulam`. Confirm each target serves the same geography and compare the source and target’s clicks and enquiries before choosing a 301. |
| Keep existing exclusions | Leave low-value directory records and canonical alternates outside the sitemap. For the other low-differentiation city × service pages, review GSC and business demand before proposing any new exclusions. |

No consolidation, deletion or redirect change is included. Export the affected URLs from Search Console and approve individual mappings before implementation.

[Google’s sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview) · [Google’s canonical guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
