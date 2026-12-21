# How many bytes do the pixels in an icon need?

[עברית](https://kitaalef.com/news/canada-computing-collections#pixel-lab) · [English](https://kitaalef.com/en/news/canada-computing-collections#pixel-lab) · [العربية](https://kitaalef.com/ar/news/canada-computing-collections#pixel-lab) · [Русский](https://kitaalef.com/ru/news/canada-computing-collections#pixel-lab)

On December 21 we added a classroom exercise to the [York University report](https://www.yorku.ca/yfile/2026/12/16/york-helps-safeguard-canadas-computing-history/) in four languages. Students in grades 7–9 can investigate why an archive needs the original color table as well as the pixel data. The school disk is fictional. The [W3C description of indexed color](https://www.w3.org/TR/png-3/#7Scanline) explains how a number can point to a color. We count uncompressed indices alone. The calculation excludes the table, headers, metadata and any compression.

A 16 by 16 icon with four possible colors uses 256 two-bit indices, or 64 bytes. Doubling both sides multiplies the area by four, giving 256 bytes. Increasing the palette to 16 colors at the original size doubles the bits per index and gives 128 bytes. Neither result identifies the color assigned to code 01.

## Release and access

[PR #695](https://github.com/oraskdev/eshkol/pull/695) followed the worksheet release `5b8e7a010e83383fd36ad46f646e6478d21f569d` and the records in #694. We found no open PR before this work. The daily-news55 PR #544 had merged. The [build and browser checks](https://github.com/oraskdev/eshkol/actions/runs/50738542784/job/156568200129) passed. Both branches reached `ca9b705ed026014f0d3a46a32138f05e5e6b17e9` by regular merge and fast-forward. Render deployment `dep-dckc3hdbedkc73c3pd5g` finished at 2026-12-21T06:23:10.221647Z. The recorded interval through 2026-12-21T06:56:03Z contained 0 HTTP 502 responses. [Verification data](../content/completion/pixel-lab-dec21-live.json) was collected by 2026-12-21T06:56:13.877674+00:00.

Type checking and 1,755 local tests passed, including 104 focused checks. The national report puts failed checks first within each language and shows counts of failures and stale records alongside missing checks. It reads saved inspection data. The timing labels separate the age of the evidence from the result. Missing data, provider errors and ambiguous same-day timestamps remain distinct. We tested keyboard access with synthetic records at 320, 390, 430, 768 and 1440 pixels. Anonymous requests to eleven restricted routes were denied. A live signed-in national session and external report and alert delivery remain unverified.

## Learning and discovery

The calculator passed 16 independent answer comparisons at each width in each language, 320 live checks in total. We checked the links in both directions, keyboard operation, 8 automated accessibility scans, and the worked answer with scripting disabled at the narrowest and widest widths. A separate offline copy printed on one A4 page per language. The interactive model supplements the article. All ten protected Hebrew articles passed checks for access, first-page previews, watermarks and QR links on 10 pages. The guest, other account and authorized file responses were 401, 403 and 200 respectively.

We found the three activities through 12 language-specific searches. All 40 title searches returned the corresponding report. Filtered pages point to the catalog canonical and carry noindex. We checked the five homepage counters at all five widths. They matched the public catalogs with 2,071 lessons, 5,950 worksheets, 2,260 magazine guides, 400 coloring pages and 60 games. The acceptance counter includes only guides with a version beginning with `edition-`, so 14 catalog guides are excluded from that total.

The acceptance inventory reported 2,246 reviewed guides, 2,071 lessons, 1,025 explanations, 53,538 worked exercises, 330 tools and games, 300 calendar and institution pages, 10,916 public pages outside News and 5,950 worksheets. The activity adds no standalone page, exercise-bank entry or news report. The worksheet automation retains all worksheet batches and eligibility checks.

## News and search providers

All ten December 21 reports were available before and after deployment in Hebrew, Arabic, English and Russian. The shortfall is zero per language. We verified all 40 article pages for visible and structured KitaAlef Team bylines, publication dates, canonicals, alternates, metadata, linked images, sources and RSS. All four updated articles and catalogs show December 21 as their modification date. The registered feed checks found 102 independently healthy sources. The ten December 22 leads remain unpublished and need fresh source and corrections checks.

The sitemap index and all 15 children passed. Comparing 243 article dates yielded 80 eligible URLs in the 48-hour news sitemap with zero differences. The public discovery test checked 944 requested pages plus the homepage. The release crawler verified 11,756 pages at 2026-12-21T06:53:48Z.

IndexNow acknowledged the four catalog paths with HTTP 200 at 2026-12-21T00:56:22.502Z on the earlier energy lab release. No fresh catalog receipt was observed. The 40 publication acknowledgments belong to [the earlier news release](../content/completion/dec21-news-live.json). The existing IndexNow job logged 0 submitted URLs at 2026-12-21T06:53:51Z. There is no separate acknowledgment for this classroom addition. Search Console last logged nine sitemap submissions at 2026-12-20T08:15:05Z. Through 2026-12-21 06:56:00 UTC, the workflow logged 1200 inspections on December 21 UTC. The last aggregate was 5956/11747 at 2026-12-21T02:14:07Z. GA4 returned `api-disabled`. Google and Bing indexing of this revision remain unconfirmed. Carry 945 public URLs in the existing capped workflow, prioritizing these eight pages and high-impression pages with few clicks.

## Outstanding checks

The previous seven Jerusalem days had 49 of 70 editions per language. The 21 missing editions per language reflect missing stories. All published stories from those days had matching translations. The 16 unavailable URLs returned 404 and stayed out of the news sitemap. Keep the Berkeley, Boise, Córdoba and Wi-Fi checks separate until the publisher evidence clears. No worker, billing limit, queue or rollback settings changed.
