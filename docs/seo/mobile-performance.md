# Mobile performance audit

Lighthouse 12.8.2 ran with mobile emulation and simulated throttling against the local Astro production preview. Each page was measured once before and once after the mobile changes. LCP measures the largest visible content element. CLS measures layout shifts, and TBT measures main-thread blocking during load.

| Page | Performance before → after | LCP before → after | CLS before → after | TBT before → after | Transfer before → after |
| --- | ---: | ---: | ---: | ---: | ---: |
| Homepage | 100 → 100 | 1,547 → 1,513 ms | 0 → 0 | 0 → 0 ms | 81 → 65 KiB |
| Chalakudy SEO | 100 → 100 | 1,522 → 1,519 ms | 0 → 0 | 0 → 0 ms | 84 → 69 KiB |
| Chalakudy creative agency | 100 → 100 | 1,513 → 1,515 ms | 0 → 0 | 0 → 0 ms | 84 → 68 KiB |
| Chalakudy website design | 100 → 100 | 1,516 → 1,511 ms | 0 → 0 | 0 → 57 ms | 84 → 69 KiB |

- **Images and reserved space.** Replaced the shared 192px PNG mark with responsive 48px and 96px WebP variants for the header, map and footer. The header loads eagerly, while the map and footer marks use lazy loading. All three have explicit dimensions. The existing inline SVG hero has an explicit intrinsic size and retains its responsive sizing.
- **Fonts and scripts.** The 24.5 KB Manrope WOFF2 has an existing preload and uses `font-display: swap`. The production build served its font-face declaration in the main stylesheet in both runs. Site and animation scripts are modules. Analytics, when configured, loads asynchronously after page load and during an idle callback.
- **Touch controls.** The homepage and the three tested service pages have direct Call and WhatsApp links in the hero. The browser test verified both at 360px, including their dimensions and a hit test at each link’s centre. The mobile navigation toggle and hero text links also have larger touch areas.

The 57 ms TBT result on the website-design page came from one run. The transfer measurements show the image savings more directly. Use Search Console’s Core Web Vitals report after deployment for real-user LCP, CLS and INP when enough data is available. [Google’s Core Web Vitals guidance](https://web.dev/articles/top-cwv)
