# News catalog submissions and a lesson on unequal samples

[Hebrew](https://kitaalef.com/news) · [Arabic](https://kitaalef.com/ar/news) · [Russian](https://kitaalef.com/ru/news) · [English](https://kitaalef.com/en/news) · [Receipts](../content/completion/catalog-receipts-dec20-live.json)

## December 20, 2026

Open the second classroom activity on any of the four news catalogs. Two shelves hold 50 and 150 books. Ten books are drawn at random from each shelf. Six in the first sample and two in the second are poetry books. How many poetry books might there be in the collection?

Counting eight out of twenty and multiplying by 200 gives 80. That gives the small shelf half the weight even though it holds a quarter of the books. Estimating separately gives 30 on the first shelf and 30 on the second. The estimate is **60 poetry books**. Only a complete count would give the exact number. The table, question and worked solution passed live checks without JavaScript at 320 and 1440 px in all four languages.

The activity links to the [December 13 census story](https://kitaalef.com/en/news/library-of-congress-census-punch-cards) in each language. We verified all four editions against the regular news sitemap, the [original source](https://blogs.loc.gov/teachers/2026/12/helping-students-investigate-data-and-democracy-with-holleriths-punch-cards-and-census-visualizations/) and their original dates. The articles stayed outside the recent RSS and 48-hour news windows.

## Submission evidence

IndexNow returned HTTP 200 (accepted) at 2026-12-20T10:57:30.876Z for the December 20 revisions of /news, /ar/news, /en/news and /ru/news. The existing release process checks the live revision and sitemap date, then records the response against the reviewed URL and date. A repeated release with an unchanged date should not resend the same catalog. The protected national view labels HTTP 202 as pending key validation and distinguishes absent receipts from unavailable data. Submission does not confirm crawling, indexing or traffic.

## Seven completed Jerusalem days

We grouped 203 news pages by publication date and language and checked missing translations separately from the daily story target.

| Language | Editions | Days with ten or more | Sum of daily shortfalls | Missing translations |
|---|---:|---:|---:|---:|
| he | 40 | 1 | 30 | 0 |
| ar | 40 | 1 | 30 | 0 |
| en | 40 | 1 | 30 | 0 |
| ru | 40 | 1 | 30 | 0 |

## Release evidence

Both branches started at 0fab6a4122 after the tracker merge. Render served 77735db84f. No PR was open and daily-news55 was merged. [PR #670](https://github.com/oraskdev/eshkol/pull/670) deployed as eb330c3cf7db00c1d0d340a27fb92b52d8314461 in dep-dcjqjtc9v7es73araf2g. The site returned the new revision at Sun Dec 20 10:30:06 UTC 2026. Render recorded 21 HTTP 502 responses in the deployment observation window. Subsequent public checks passed. Continue to monitor availability during deploys. This change preserves the independent queue, rollback, spending limits and worksheet track.

- Type checking, 56 focused tests, 1,718 tests in 164 files and the [production build and browser journeys](https://github.com/oraskdev/eshkol/actions/runs/50609780594/job/156163285937) passed. The sitemap test initially exceeded five seconds both in focused testing and in the full suite. Running the full suite separately still timed out. The test now builds each sitemap once for each date and checks every URL against the same document. The original five-second timeout and assertions passed.
- The protected panel passed keyboard and layout checks in five widths with synthetic data. Tests covered ordinary admin denial and privileged export access. Ten anonymous production checks protected national data. The signed-in production view, physical devices and manual assistive technology testing remain open.
- Keyboard tests opened the sample table and verified the answer across 20 combinations of language and width from 320 to 1440 px. The four catalogs and four sample stories passed overflow checks. Automated accessibility checks at 390 px found no violations. All four links to the census story opened from the activity at 320 px. The existing vote simulator still returned all seven outcomes.
- Eleven protected Hebrew news PDFs and their first-page previews passed content, watermark and footer checks. Guest and second-account requests could not reuse signed files. The separate worksheet tracker still owns curriculum coverage.

## Source checks

The existing editorial source checker matched all ten published reports. It found 8 usable Google Trends phrases in Israel and 0 matching stories. An earlier generic HTTP check returned 403 or 406 for three published URLs and one lead. The project reader subsequently verified the originals and matched canonical links, dates and article bodies for the ten candidate pages. The December 21 list is for review only. Check the facts, original research, dates, rights and corrections again before use. No article was published ahead of schedule.

## Discovery and operations

The Jerusalem day had ten stories in each language before and after deployment. The daily shortfall was zero. No additional report was published. All 40 editions matched the visible and structured author, source, reciprocal language links, metadata, RSS and news maps. All 30 daily WebP images passed watermark and size checks. Keep 16 withdrawn or held paths separate and recheck the ten December 21 leads before use.

The index, 14 regular sitemaps and 48-hour news map passed with 11,702 distinct URLs. The four catalog lastmod values match the December 20 activity revision. Checked 15 sitemaps and 844 requested pages. Indexing unverified. The five homepage links matched 2,068 lessons, 5,941 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. The accepted library includes 2,246 guides, 53,490 exercises, 1,025 detailed explanations, 330 tools and games, 300 calendar and institution pages and 10,904 non-news pages. The games catalog linked 58 /games/ paths and two /activities/ paths. The site reported 102 healthy sources. No exercise counter was incremented for this activity.

As of 2026-12-20 10:58:10 UTC, the last Search Console submission log showed 9 sitemap submissions at 2026-12-20T08:15:05Z. The capped workflow logged 1200 inspections on December 20 UTC. The most recent aggregate was 5683/11681 indexed at 2026-12-20T03:18:58Z. The last observed IndexNow batch covered 4 URLs at 2026-12-20T10:57:30Z. Earlier publication acknowledgements belong to the previous release. Individual Google or Bing indexing and separate receipts for the December 13 editions remain unconfirmed. Carry 845 paths for inspection, prioritizing changed pages and high impressions with few clicks.

The operations log showed completed alert and report checks. Delivery remains unconfirmed. GA4 reported api-disabled. Comparable property traffic, Bing coverage and delivery confirmations for alerts and reports remain open. Recheck the existing provider workflows without increasing quotas.
