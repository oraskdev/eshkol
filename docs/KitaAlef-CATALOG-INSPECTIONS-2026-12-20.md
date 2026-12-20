# Google inspection history and equal chances in a library draw

[Hebrew](https://kitaalef.com/news) · [Arabic](https://kitaalef.com/ar/news) · [Russian](https://kitaalef.com/ru/news) · [English](https://kitaalef.com/en/news) · [Receipts](../content/completion/catalog-inspections-dec20-live.json)

## December 20, 2026

Open the school library activity on a news catalog and scroll to round two. Students decide how to draw 20 cards so every book on the two shelves has the same chance of being picked. Each choice reveals its own comparison. The lesson is designed for learners who can already compare fractions and scale a ratio.

| Cards from the shelf of 50 | Cards from the shelf of 150 | Chance on A divided by chance on B |
|---:|---:|---:|
| 10 | 10 | 3 |
| 5 | 15 | 1 |
| 15 | 5 | 9 |

Drawing 5 and 15 gives each book a one-in-ten chance. A fresh draw contains 3 poetry books from the first shelf and 4 from the second. That gives an estimate of **70 poetry books**. The previous estimate was 60. The class can explain why different samples can give different estimates from an unchanged collection. All three probability ratios and the final estimate were verified independently. The activity worked without JavaScript at 320 and 1440 px in all four languages.

The activity links to the [December 13 census story](https://kitaalef.com/en/news/library-of-congress-census-punch-cards) in each language. We verified all four editions against the regular news sitemap, the [original source](https://blogs.loc.gov/teachers/2026/12/helping-students-investigate-data-and-democracy-with-holleriths-punch-cards-and-census-visualizations/) and their original dates. The articles stayed outside the recent RSS and 48-hour news windows.

## National dashboard

The protected news panel reads four allowlisted URLs from existing Search Console inspection records. It shows the latest saved status, inspection time, crawl time and public revision date. A warning flags an older crawl or inspection. A same-day crawl cannot establish which version was seen. Data errors, unavailable storage, absent records and a different Google canonical are separate states. Provider-supplied URLs stay out of the rendered HTML. Refreshes use no provider quota.

The December 20 catalog dates were already submitted on eb330c3cf7 at 2026-12-20T10:57:30.876Z with HTTP 200. That receipt predates this release. Dates are unchanged because both activities shipped on December 20. The existing runner deduplicates each URL and date pair. The release crawler verified 11702 canonicals at 2026-12-20T12:57:00Z. IndexNow logged 0 new URLs at 2026-12-20T12:57:03Z. No new receipt is attributed to the updated text.

## Seven completed Jerusalem days

We grouped 203 news pages by publication date and language and checked missing translations separately from the daily story target.

| Language | Editions | Days with ten or more | Sum of daily shortfalls | Missing translations |
|---|---:|---:|---:|---:|
| he | 40 | 1 | 30 | 0 |
| ar | 40 | 1 | 30 | 0 |
| en | 40 | 1 | 30 | 0 |
| ru | 40 | 1 | 30 | 0 |

## Release evidence

Both branches started at 62de1e8809 after the tracker merge. Render served eb330c3cf7. No PR was open and daily-news55 was merged. [PR #672](https://github.com/oraskdev/eshkol/pull/672) deployed as db1c5bb949d5d4b86c373f0bf87cf0d85d3f3322 in dep-dcjsacu7bikc73fdm2i0. The site returned the new revision at Sun Dec 20 12:26:10 UTC 2026. Render recorded 34 HTTP 502 responses in the deployment observation window. Subsequent public checks passed. Continue to monitor availability during deploys. This change preserves the independent queue, rollback, spending limits and worksheet track.

- Type checking, 63 focused tests, 1,725 tests in 164 files and the [production build and browser journeys](https://github.com/oraskdev/eshkol/actions/runs/50621500294/job/156199969269) passed. The inspection tests included a failed check with an older canonical still in storage.
- The synthetic mobile panel initially put labels too close to timestamps. Wrapping and spacing were corrected and retested.
- The protected panel passed keyboard and layout checks in five widths with synthetic data. Tests covered ordinary admin denial and privileged export access. Ten anonymous production checks protected national data. The signed-in production view, physical devices and manual assistive technology testing remain open.
- Keyboard tests opened all three sampling choices and verified both estimates across 20 combinations of language and width from 320 to 1440 px. The four catalogs and four sample stories passed overflow checks. Automated accessibility checks at 390 px found no violations. All four links to the census story opened from the activity at 320 px. The existing vote simulator still returned all seven outcomes.
- Eleven protected Hebrew news PDFs and their first-page previews passed content, watermark and footer checks. Guest and second-account requests could not reuse signed files. The separate worksheet tracker still owns curriculum coverage.

## Shared worksheet tracker

The read-only production audit at 2026-12-20T12:31:47.628518+00:00 reconciled 5,941 distinct URLs with the canonical worksheet sitemap. Under age-matched-source-v1, 1,370 of 2,548 named difficulty cells reached ten. 1,178 are below target, including 300 empty cells. All 637 URL unions matched their direct counts and 362 reached ten. The 2287 unmapped combinations stay outside the denominator. This is a count check. The worksheet track owns individual acceptance and publication.

## Source checks

The existing editorial source checker matched all ten published reports. It found 9 usable Google Trends phrases in Israel and 0 matching stories. An earlier generic HTTP check returned 403 or 406 for three published URLs and one lead. The project reader subsequently verified the originals and matched canonical links, dates and article bodies for the ten candidate pages. The December 21 list is for review only. Check the facts, original research, dates, rights and corrections again before use. No article was published ahead of schedule.

## Discovery and operations

The Jerusalem day had ten stories in each language before and after deployment. The daily shortfall was zero. No additional report was published. All 40 editions matched the visible and structured author, source, reciprocal language links, metadata, RSS and news maps. All 30 daily WebP images passed watermark and size checks. Keep 16 withdrawn or held paths separate and recheck the ten December 21 leads before use.

The index, 14 regular sitemaps and 48-hour news map passed with 11,702 distinct URLs. The four catalog lastmod values match the December 20 activity revision. Checked 15 sitemaps and 844 requested pages. Indexing unverified. The five homepage links matched 2,068 lessons, 5,941 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. The accepted library includes 2,246 guides, 53,490 exercises, 1,025 detailed explanations, 330 tools and games, 300 calendar and institution pages and 10,904 non-news pages. The games catalog linked 58 /games/ paths and two /activities/ paths. The site reported 102 healthy sources. No exercise counter was incremented for this activity.

As of 2026-12-20 12:57:49 UTC, the last Search Console submission log showed 9 sitemap submissions at 2026-12-20T08:15:05Z. The capped workflow logged 1200 inspections on December 20 UTC. The most recent aggregate was 5683/11681 indexed at 2026-12-20T03:18:58Z. The last observed IndexNow batch covered 0 URLs at 2026-12-20T12:57:03Z. Earlier acknowledgements are retained with their original dates. Individual Google or Bing indexing and separate receipts for the December 13 editions remain unconfirmed. Carry 845 paths for inspection, prioritizing changed pages and high impressions with few clicks.

The operations log showed completed alert and report checks. Delivery remains unconfirmed. GA4 reported api-disabled. Comparable property traffic, Bing coverage and delivery confirmations for alerts and reports remain open. Recheck the existing provider workflows without increasing quotas.
