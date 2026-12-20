# KitaAlef search verification · 20 December 2026

## What changed for readers

Magazine and category searches with two q values returned HTTP 500. Both now show results for the first value and return 200. Catalog searches and filters tell crawlers to follow links and exclude the result page from search. A tracking parameter on the second learning page used to point to page one. The canonical now retains page two and each page has a distinct title. Thirteen Hebrew hubs describe their visible breadcrumbs.

Each reviewed translation now links back to the full group in the regular sitemap. The digest check removes translations from the sitemap when a source changes. The independent 48-hour news feed keeps its publication dates. Printable previews remain readable. Their HTTP headers now exclude them from search, including image results.

## Production evidence

- The initial release was `29a1450c596ed90cdb59b1d994681c5441de7240`. The two branches already carried the #675 receipts. No pending PR preceded #676. The independent repeated-query proposal #677 closed without merge.
- #676 and #678 passed the production build and the desktop, mobile and installed-app checks. The final SEO change passed 1,732 tests across 164 files and TypeScript validation. The owner’s storage change #679 followed and retained both fixes. We rechecked its live release `d3d9bed7a148bd3f9679153d87fc1e2f1803e9ad` on dep-dck0h92ji7is73bed6r0 at 2026-12-20T17:29:10.675359+00:00.
- The sitemap index and all 15 children passed XML checks. There were 11,702 distinct ordinary entries. The same 10,491 entries retained their dates, and no content modification dates were invented for metadata changes. All 5,941 public worksheets appeared in the worksheet sitemap.
- A before and after comparison of 319 HTML pages covered all 220 URLs in 55 four-language groups, including 50 news stories. Sitemap and HTML language links disagreed on 205 URLs before the release and zero afterward. Today's feeds and sitemaps matched ten reports per language. Sixteen withheld URLs still returned 404.
- The production discovery test checked 884 paths plus the homepage. Across nine directories, all 398 result pages passed canonical, previous and next link checks with unique page titles. The 25 query probes include two intentional 404s for out-of-range pages.
- The five linked homepage counters matched 2,068 lessons, 5,941 worksheets, 2,260 magazine guides, 400 coloring pages and 60 games. At widths of 320, 390, 430, 768 and 1440 pixels the counters remained visible without horizontal overflow or axe violations in the counter region.
- Three different watermarked A4 previews opened and closed by keyboard with focus restored. Their WebP responses carried noindex. Anonymous original requests returned 401. Ten restricted route probes redirected to login with noindex and no CSV. HTTP and www requests for /learn redirected permanently to the HTTPS apex.
- Render recorded 55, 65, 43 HTTP 502 responses respectively during the three release windows, including probes. Each homepage recovered. This count does not measure affected visitors. No changes were made to the independent queue, storage rollout, providers or spending limits by the SEO patches.

## Search provider evidence

Search Console recorded nine sitemap submissions at 08:15:05 UTC on 20 December, including the index. The latest observed quota-limited inspection batch at 03:18:58 UTC checked 150 URLs and reported 5,683 indexed among 11,681 in that earlier snapshot. The current inventory has changed. That snapshot cannot establish the indexing of these fixes.

At 2026-12-20 17:27:30 UTC, the latest completed release crawl covered 11702 URLs on `c5ee52f300635f6910f9eaf6b0bc429cd5eddcc1` at 2026-12-20T16:54:40Z. The latest IndexNow run reported 0 fresh URLs at 2026-12-20T16:54:41Z. Metadata changes did not create new URLs. See the verification pull request for subsequent runner observations. Neither provider confirmed individual rankings or search traffic. The GA4 API reported api-disabled. Bing Webmaster performance and per-URL Google verdicts were unavailable here.

Carry the 885 active paths in the [verification record](../content/completion/seo-catalog-dec20-live.json) through the existing capped inspection workflow. Keep the 16 held editions separate until the source checks pass. Compare equivalent Search Console and GA4 dates when reporting access returns.
