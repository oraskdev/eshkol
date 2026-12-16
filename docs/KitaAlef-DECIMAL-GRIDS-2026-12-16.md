# Decimal comparison and addition beyond a whole

16 December 2026 · [Production change](https://github.com/oraskdev/eshkol/pull/595) · [Evidence](../content/completion/decimal-grids-dec16-live.json) · Verified at 2026-12-16T07:35:05.515205+00:00

[Compare decimals](https://kitaalef.com/learn/decimal-comparison#decimal-grids) shows why seven tenths covers more cells than 68 hundredths, and why 0.6 and 0.60 cover the same area. In [decimal addition](https://kitaalef.com/learn/decimal-place-workshop#decimal-grids), 0.78 plus 0.38 fills one grid and 16 cells in the next. Each mistaken choice gives a specific clue. Switching examples clears the answer and collapses the explanation.

Comparison follows [4.NF.7](https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=31) for grades 4–6 practice. Addition follows [5.NBT.7](https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=35) for grade 5. Each lesson gained 12 new problems with hints, checked answers and worked explanations. The two existing pages now have 48 printable problems. The eight interactive examples receive no additional credit.

## Release checks

- Production commit `e192a9c9b96e887a1732f183fbc5d7b9d8065ed1` appeared in Render deployment `dep-dch3kiou01pc738tg7u0` and the live progress endpoint. Both Git branches matched this commit before the evidence update. The baseline release was `b40e4459c6fb904091db5c318a549bc0dbaae928`. The earlier branch difference was documentation only. No open pull request was found at intake. The daily-news55 work had merged in #544.
- At 07:32 UTC the homepage, news index and comparison page each also returned 502 before recovering. The progress endpoint returned HTTP 502 on 11 probes during the switch. It served the new release by Wed Dec 16 07:33:30 UTC 2026. These samples do not measure total downtime.
- A local PostgreSQL export check used simulated roles and synthetic navigation counts. It rejected an ordinary administrator, filtered out private paths and small groups, returned only the five in-range transitions for the super-admin and applied no-store and noindex.
- TypeScript and 1,544 tests passed locally. The [GitHub job](https://github.com/oraskdev/eshkol/actions/runs/49738894265/job/153222561870) checked the production build and browser journeys. Regression coverage includes switching examples after an answer.
- Both live lesson panels passed keyboard, touch target, horizontal overflow and scoped automated accessibility checks at 320, 390, 430, 768 and 1,440 px. An installed Chromium PWA opened both in standalone mode. Device-specific testing on iOS and Android remains open.
- Both lesson searches found the canonical page. The reciprocal links, visible questions and hints, titles, descriptions, indexing directives, and December 16 sitemap dates matched. The worked explanations were absent from public HTML.
- Both protected originals returned a non-cacheable PDF for the requesting account. A guest received 401 and a second account received 403. Verified the prompt, answer and explanation for all 48 problems. Both public WebP previews matched page one. All 28 A4 pages had watermarks and a QR footer resolving to the correct lesson URL. No signed links or private screenshots are in the evidence.
- Anonymous access to the growth dashboard, export and search report redirected to login. Authenticated national dashboard and recipient delivery still require direct observation.

## Public counts

| Inventory | Verified | Goal | Remaining |
|---|---:|---:|---:|
| Reviewed guides | 2,246 | 2,000 | 0 |
| Lessons | 2,048 | 2,000 | 0 |
| Detailed explanations | 1,025 | 1,000 | 0 |
| Worked exercises | 3,901 | 50,000 | 46,099 |
| Tools and games | 302 | 300 | 0 |
| Calendar and institution pages | 300 | 300 | 0 |
| Distinct accepted education URLs excluding news | 10,752 | 9,600 | 0 |

The homepage displayed 2,048 lessons, 5,837 worksheets, 2,259 guides, 400 coloring pages and 32 games at five widths. There are 13 guides outside the reviewed subset.

The independent worksheet audit found 1,322 of 2,548 eligible difficulty cells at ten or more, 1,226 below target and 300 empty. Of 637 eligible pairs, 350 had at least ten unique URLs across all levels. The worksheet automation retains that work.

## News and search

The Jerusalem date was December 16. All ten stories were already live at the start. After release, [Hebrew](https://kitaalef.com/news), [English](https://kitaalef.com/en/news), [Arabic](https://kitaalef.com/ar/news) and [Russian](https://kitaalef.com/ru/news) each had ten editions. No missing translations or extra stories. Checked ten primary sources, four catalogs, RSS, bylines in visible text and structured data, reciprocal language links, dates, the regular and 48-hour news maps (120 and 116 entries), 30 image references and eight searches. Ten December 17 leads passed source URL and timestamp checks only. Recheck relevance, freshness and corrections before assigning them.

The sitemap index, 14 content maps and the language map passed validation. The inventory contained 11,438 distinct URLs. Discovery passed for 455 active paths including both lessons. Four withdrawn editions still returned 404 and remain separate. The runner deferred a different candidate, `kafr-qasim-arabic-public-language`, at 07:31:51 UTC. The publisher also returned 403 on the independent check, and the four possible local article routes returned 404. This candidate remains outside the daily ten and the active inspection set.

- The last observed Search Console sitemap submission was 2026-12-16T07:05:03Z. At 2026-12-16T02:20:10Z the inspection job recorded 2 checks and 3557/11414 indexed in the aggregate. This does not confirm either updated lesson.
- The previous release completed its crawl of 11,438 canonicals at 06:38:12 UTC after an earlier 502. IndexNow logged one submission at 06:32:29 UTC for the previous release. Recheck the current release crawl and IndexNow job. Neither lesson has a new URL-specific receipt. The daily site limit of 1,200 inspections was exhausted before this update. Keep all active paths for inspection and the four holds for source review. Bing and Google indexing remain unconfirmed for these revisions.
- At 2026-12-16T07:31:44Z the GA4 report returned **api-disabled**. Check Analytics Data API activation on the reporting project's identity and Viewer access to the intended property. Reconcile equal date ranges and filters before comparing traffic. Unavailable visits remain unknown.
- The latest observed alert and report job logs were 2026-12-16T07:31:44Z and 2026-12-16T07:31:44Z. Neither proves delivery. No changes to spending controls, scheduling or concurrency were made.

The next growth pass should reconcile the release, recheck daily news and extend source-backed worked practice. Continue the measured dashboard, provider, delivery, accessibility and access-control checks in the [master tracker](../content/completion/master-operations.json).
