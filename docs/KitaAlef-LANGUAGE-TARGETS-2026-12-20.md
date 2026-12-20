# Weekly language targets and the classroom voting simulator

[Hebrew](https://kitaalef.com/news) · [Arabic](https://kitaalef.com/ar/news) · [Russian](https://kitaalef.com/ru/news) · [English](https://kitaalef.com/en/news) · [Receipts](../content/completion/language-targets-dec20-live.json)

## December 20, 2026

On each news catalog, open the club activity and use the new vote selector. Each step redraws the sixteen votes and explains the two totals. No account is required and no vote is saved. Ten of sixteen members replied. Eight voted yes and two voted no. The reported 80% describes respondents. Support could finish between 8 and 14 votes, with 9 required for a majority of all members. Tests checked all 64 ways the remaining six members could vote. The worked answer is available without JavaScript.

National editors can reopen each of the previous seven Jerusalem dates. The dashboard separates published stories from missing translations and shows links to affected originals. A correction invalidates old translations until review. A day without articles contributes zero missing translations and retains its publication shortfall. The same database query supplies the publication pace and edition counts. If it fails, the dashboard displays an unavailable message.

## Public cross-check for December 13–19

The first release exposed a gap on December 13. The [Library of Congress lesson](https://kitaalef.com/news/library-of-congress-census-punch-cards) was available only in Hebrew. Its [primary source](https://blogs.loc.gov/teachers/2026/12/helping-students-investigate-data-and-democracy-with-holleriths-punch-cards-and-census-visualizations/) passed the existing source checks. The follow-up added full [English](https://kitaalef.com/en/news/library-of-congress-census-punch-cards), [Arabic](https://kitaalef.com/ar/news/library-of-congress-census-punch-cards) and [Russian](https://kitaalef.com/ru/news/library-of-congress-census-punch-cards) editions and an original illustration. Six out of 20 books gives 30%, an estimate of 60 out of 200. All four pages retained their December 13 date and showed a December 20 revision. They appear in the regular sitemap and fall outside the latest 30 RSS items and 48-hour news window.

The first release also allowed an early vote before the tally could update. The follow-up keeps the selector disabled until interactive. Three timed startup checks on the Hebrew catalog verified matching totals.

The new private weekly totals distinguish missing translations from daily publication targets. For an independent check, we read the publication timestamps on 203 canonical news pages listed in the regular news sitemap and grouped them by Jerusalem date and language. These figures cover the seven completed days. They exclude today. A later surplus cannot offset a missed target.

| Language | Editions | Days with ten or more | Sum of daily shortfalls | Missing translations |
|---|---:|---:|---:|---:|
| he | 40 | 1 | 30 | 0 |
| ar | 40 | 1 | 30 | 0 |
| en | 40 | 1 | 30 | 0 |
| ru | 40 | 1 | 30 | 0 |

## Release evidence

Both branches started at dce62a6913 after the tracker merge. Render served 4aabe2b003. No PR was open and daily-news55 was merged. [PR #667](https://github.com/oraskdev/eshkol/pull/667) deployed as 2d934fc845 with 37 HTTP 502 responses during the observed switch. The [follow-up merge](https://github.com/oraskdev/eshkol/pull/668) deployed as 77735db84f015da7a5cdd74687e000505937436d in dep-dcjpfhgu01pc73ef6v5g. The site returned the new revision at Sun Dec 20 09:12:39 UTC 2026. Render recorded 49 HTTP 502 responses in the deployment observation window. Public checks subsequently passed. Keep tracking availability on deploy. No changes were made to workers, rollback, spending controls or worksheets.

- Type checking, 1,711 tests, the [production build and browser journeys](https://github.com/oraskdev/eshkol/actions/runs/50602485769/job/156140364812) passed. A separate isolated database test rendered the language panel with a missing translation. At five widths from 320 to 1440 px keyboard expansion passed and no horizontal overflow was detected. The synthetic panel showed one prior published original and three missing translations. No live private screenshot was saved.
- Tests covered ordinary admin denial and privileged export access. All ten live anonymous page and export checks denied access to national data. The authenticated production panel and physical devices remain unverified.
- Keyboard tests verified all seven vote outcomes in 20 combinations of language and width, both locally and on production. Public keyboard checks opened the activity, the worked answer, all three headline explanations and the bounds in four languages at five widths. The four catalogs and four sample story pages passed overflow checks. Automated accessibility checks at 390 px found no violations. All four related story links opened after scrolling at 320 px. Manual assistive technology testing remains open.
- Eleven protected Hebrew news PDFs and their first-page previews passed content, watermark and footer checks. Guest and second-account requests could not reuse signed files. The separate worksheet tracker still owns curriculum coverage.

## Source checks

The existing editorial source checker matched all ten published reports. It found 8 usable Google Trends phrases in Israel and 0 matching stories. An earlier generic HTTP check returned 403 or 406 for three published URLs and one lead. The project reader subsequently verified the originals and matched canonical links, dates and article bodies for the ten candidate pages. The December 21 list is for review only. Check the facts, original research, dates, rights and corrections again before use. No article was published ahead of schedule.

## Discovery and operations

The Jerusalem day had ten stories in each language before and after deployment. The daily shortfall was zero. No additional report was published. All 40 editions matched the visible and structured author, source, reciprocal language links, metadata, RSS and news maps. All 30 daily WebP images passed watermark and size checks. Keep 16 withdrawn or held paths separate and recheck the ten December 21 leads before use.

The index, 14 regular sitemaps and 48-hour news map passed with 11,702 distinct URLs. The four catalog lastmod values match the December 20 activity revision. Checked 15 sitemaps and 844 requested pages. Indexing unverified. The five homepage links matched 2,068 lessons, 5,941 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. The accepted library includes 2,246 guides, 53,490 exercises, 1,025 detailed explanations, 330 tools and games, 300 calendar and institution pages and 10,904 non-news pages. The games catalog linked 58 /games/ paths and two /activities/ paths. The site reported 102 healthy sources. No exercise counter was incremented for this activity.

As of 2026-12-20 09:16:14 UTC, the last Search Console submission log showed 9 sitemap submissions at 2026-12-20T08:15:05Z. The capped workflow logged 1200 inspections on December 20 UTC. The most recent aggregate was 5683/11681 indexed at 2026-12-20T03:18:58Z. The last observed IndexNow batch covered 0 URLs at 2026-12-20T08:54:38Z. Earlier publication acknowledgements belong to the previous release. Separate submission for the four catalog URLs and the census editions and individual Google or Bing indexing remain unconfirmed. Carry 845 paths for inspection, prioritizing changed pages and high impressions with few clicks.

The operations log showed completed alert and report checks. Delivery remains unconfirmed. GA4 reported api-disabled. Comparable property traffic, Bing coverage and delivery confirmations for alerts and reports remain open. Recheck the existing provider workflows without increasing quotas.
