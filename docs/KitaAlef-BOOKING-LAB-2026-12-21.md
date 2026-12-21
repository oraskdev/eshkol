# How long should a library wait before counting return visits?

[עברית](https://kitaalef.com/news/york-first-customer-pilot#booking-lab) · [English](https://kitaalef.com/en/news/york-first-customer-pilot#booking-lab) · [العربية](https://kitaalef.com/ar/news/york-first-customer-pilot#booking-lab) · [Русский](https://kitaalef.com/ru/news/york-first-customer-pilot#booking-lab)

The [York University report](https://www.yorku.ca/yfile/2026/12/16/schulich-launches-program-to-help-york-innovators-bring-discoveries-to-market/) discusses a program for piloting new ideas. In the activity for grades 7–9, students choose a follow-up period, a group and a day to review a library booking pilot. The groups and figures are fictional. No individual records are collected.

Each group has ten people. The seven-day result at the end of day 8 is six out of ten. Counting the ten later arrivals before their full week would give a misleading 30% instead of 60%. The later group has a measured three-day result of zero at that point. Its seven-day result is still unknown. At the end of day 12 the two completed groups together have eleven returns out of twenty, or 55%.

## Release and access

[PR #703](https://github.com/oraskdev/eshkol/pull/703) followed the survey activity release `5b9b394401a0c1ac937a455a721b640fc6859ad2` and the records in #702. We found no open PR before this work. The daily-news55 PR #544 had merged. The [build and browser checks](https://github.com/oraskdev/eshkol/actions/runs/50814802337/job/156821889818) passed. Both branches reached `704a2022c26a08d98fc585fa3abcf2ee96994a8a` by regular merge and fast-forward. Render deployment `dep-dckj6dlbedkc73cdh070` finished at 2026-12-21T14:28:13.798343Z. The recorded interval through 2026-12-21T15:01:35Z contained 0 HTTP 502 responses. [Verification data](../content/completion/booking-lab-dec21-live.json) was collected by 2026-12-21T15:01:45.549409+00:00.

Type checking and 1,762 local tests passed, including 111 focused checks.

### Weekly news export

The new national super-admin CSV contains one row per language for each of the last seven completed Jerusalem days. It distinguishes the number of stories still needed from the number of missing or outdated translations. A quiet day has ten missing stories and zero translation gaps. Story counts repeat for each language, so the dashboard tells readers to choose one language when totaling stories. The export uses the same correction checks as the dashboard and makes no provider calls. Tests covered anonymous and ordinary admin denial, super-admin access, Jerusalem midnight, stale and ambiguous requests, unpublished content, late corrections, empty days and database failure.

In an isolated database we replayed 59 public stories, covering 236 article URLs including the current day. All 28 weekly rows matched a separate count by Jerusalem date and language. The ten current-day reports stayed out of the export. December 18 had no publications, a shortfall of ten stories and zero missing translations. We tested keyboard access with synthetic records at 320, 390, 430, 768 and 1440 pixels. Anonymous requests to twelve restricted routes were denied. The existing alert and report jobs recorded checks. A live signed-in national session and external report and alert delivery remain unverified.

## Learning and discovery

The booking activity passed 36 independent answer comparisons at each width in each language, 720 live checks in total. We checked the links in both directions, keyboard operation, 8 automated accessibility scans, and the worked answer with scripting disabled at the narrowest and widest widths. At 320 pixels we scrolled each of the three worked steps and the final question into view in each language. All 16 cleared the fixed navigation.

We checked the answers and article links on all four one-page A4 handouts. The interactive model supplements the article. All ten protected Hebrew articles passed checks for access, first-page previews, watermarks and QR links on 10 pages. The guest, other account and authorized file responses were 401, 403 and 200 respectively.

The search field appeared before the activity links in all 20 catalog checks. We found the seven activities through 28 language-specific searches. All 40 title searches returned the corresponding report. Filtered pages point to the catalog canonical and carry noindex. We checked the five homepage counters at all five widths. They matched 2,071 lessons, 5,950 worksheets, 2,260 magazine guides, 400 coloring pages and 60 games. The acceptance counter requires a guide version beginning with `edition-`, excluding fourteen catalog guides.

The acceptance inventory reported 2,246 guides, 2,071 lessons, 1,025 explanations, 53,538 worked exercises, 330 tools and games, 300 calendar and institution pages, 10,916 public pages outside News and 5,950 worksheets. The activity adds no standalone page, exercise-bank entry or news report. The worksheet automation retains all worksheet batches and eligibility checks.

## News and search providers

All ten December 21 reports were available before and after deployment in Hebrew, Arabic, English and Russian. The shortfall is zero per language. We verified all 40 article pages for visible and structured KitaAlef Team bylines, publication dates, canonicals, alternates, metadata, linked images, sources and RSS. All four updated articles and catalogs show December 21 as their modification date. The registered feed checks found 101 independently healthy sources. None of the ten trend terms matched the ten verified stories. The ten December 22 leads remain unpublished and need fresh source and corrections checks.

The sitemap index and all 15 children passed. Comparing 243 article dates yielded 80 eligible URLs in the 48-hour news sitemap with zero differences. The discovery test checked 944 requested pages plus the homepage. The release crawler verified 11,756 pages at 2026-12-21T14:58:32Z.

IndexNow acknowledged the four catalog paths with HTTP 200 at 2026-12-21T00:56:22.502Z on the earlier energy lab release. No fresh catalog receipt was observed. The 40 publication acknowledgments belong to [the earlier news release](../content/completion/dec21-news-live.json). The existing IndexNow job logged 0 submitted URLs at 2026-12-21T14:58:34Z. There is no separate acknowledgment for this classroom addition. Search Console last logged 9 sitemap submissions at 2026-12-21T08:59:39Z, before this deployment. Through 2026-12-21 15:00:45 UTC, the workflow logged 1,200 inspections on December 21 UTC. The last aggregate was 5,956 of 11,747 indexed at 2026-12-21T02:14:07Z, also before deployment. GA4 returned `api-disabled`. Google and Bing indexing of this revision remain unconfirmed. Carry 945 public URLs in the existing capped workflow, prioritizing the four news catalogs, the four updated articles and high-impression pages with few clicks.

## Outstanding checks

The seven completed Jerusalem days had 49 of 70 editions per language. There were 21 missing stories. The daily totals from December 14 through 20 were 9, 10, 9, 9, 0, 2 and 10. All published stories from those days had matching translations. The 16 unavailable URLs returned 404 and stayed out of the news sitemap. Berkeley’s sixth factual marker differed, the separate Boise water models source changed in paragraph two and Córdoba’s third paragraph changed. The Wi-Fi source matched independently, but the production job could not reach the publisher. All four reports remain on hold in all languages. No worker, billing limit, queue or rollback settings changed.
