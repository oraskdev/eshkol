# Adding fractions and completing a whole

16 December 2026 · [Hebrew wording and access tests](https://github.com/oraskdev/eshkol/pull/593) · [Release #592](https://github.com/oraskdev/eshkol/pull/592) · [Evidence](../content/completion/fraction-strips-dec16-live.json) · Verified at 2026-12-16T06:07:53.096950+00:00

Students can [add fractions in equal pieces](https://kitaalef.com/learn/add-fractions-unlike-denominators#fraction-strips) or [complete a whole](https://kitaalef.com/learn/mixed-number-improper-fraction#fraction-strips). When the sum of three quarters and two thirds crosses one, the first strip fills and the second shows the five remaining twelfths. In the second activity students count how many empty places are left in a partially filled strip. Each mistaken choice receives a specific clue, and changing the example clears the response and closes the explanation.

The mixed-number activity uses [4.NF.3](https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=30). Addition with unlike denominators is marked for Grades 5–6 and follows [5.NF.1 and 5.NF.2](https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=36). Each lesson gained 12 problems with a hint, a checked answer and a worked explanation. The two existing pages now have 48 print problems. The eight interactive examples are excluded from the exercise increment.

## Release checks

- Production commit `b40e4459c6fb904091db5c318a549bc0dbaae928` appeared in Render deployment `dep-dch2blvb9u1s73c4gufg` and the live progress endpoint. Both Git branches matched this commit before the evidence update. The baseline release was `61656e8f300f7b8baa666e3e523ca7b433d03f8a`. The earlier branch difference was documentation only. No open pull request was found at intake. The daily-news55 work had merged in #544.
- The first release `2de8e94cf381e1aa8bc1d7cf1b866f686debf7e4` added all 24 problems. The installed app review caught a singular/plural error in the displayed remainder. The subsequent release corrected the feedback, kept equations together and extended the automated checks. Credit for this second change is zero. The first switch recorded five HTTP 502 samples.
- The progress endpoint returned HTTP 502 on 5 probes during the switch. It served the new release by Wed Dec 16 06:05:07 UTC 2026. These samples do not measure total downtime.
- A local PostgreSQL export check used simulated roles and synthetic navigation counts. It rejected an ordinary administrator, filtered out private paths and small groups, returned only the five in-range transitions for the super-admin and applied no-store and noindex.
- TypeScript and 1,542 tests passed locally. The [GitHub job](https://github.com/oraskdev/eshkol/actions/runs/49726615393/job/153182558047) checked the production build and browser journeys. Regression coverage includes switching examples after an answer.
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
| Worked exercises | 3,877 | 50,000 | 46,123 |
| Tools and games | 302 | 300 | 0 |
| Calendar and institution pages | 300 | 300 | 0 |
| Distinct accepted education URLs excluding news | 10,752 | 9,600 | 0 |

The homepage displayed 2,048 lessons, 5,837 worksheets, 2,259 guides, 400 coloring pages and 32 games at five widths. There are 13 guides outside the reviewed subset. The existing magazine job published [Counting intervals in Tishri](https://kitaalef.com/magazine/tishri-distance) at 06:00 UTC. Its catalog link, canonical, last modification and three images passed. Its IndexNow ping returned HTTP 200 at 06:00:04 UTC. It is separate from the 24 problems credited here.

The independent worksheet audit found 1,322 of 2,548 eligible difficulty cells at ten or more, 1,226 below target and 300 empty. Of 637 eligible pairs, 350 had at least ten unique URLs across all levels. The worksheet automation retains that work.

## News and search

The Jerusalem date was December 16. All ten stories were already live at the start. After release, [Hebrew](https://kitaalef.com/news), [English](https://kitaalef.com/en/news), [Arabic](https://kitaalef.com/ar/news) and [Russian](https://kitaalef.com/ru/news) each had ten editions. No missing translations or extra stories. Checked ten primary sources, four catalogs, RSS, bylines in visible text and structured data, reciprocal language links, dates, the regular and 48-hour news maps (120 and 116 entries), 30 image references and eight searches. Ten December 17 leads passed source URL and timestamp checks only. Recheck relevance, freshness and corrections before assigning them.

The sitemap index, 14 content maps and the language map passed validation. The inventory contained 11,438 distinct URLs. Discovery passed for 453 active paths including both lessons. Four withdrawn editions still returned 404 and remain separate.

- The last observed Search Console sitemap submission was 2026-12-15T06:49:55Z. At 2026-12-16T02:20:10Z the inspection job recorded 2 checks and 3557/11414 indexed in the aggregate. This does not confirm either updated lesson.
- IndexNow deduplicates by URL. The initial release completed its scan of 11,437 canonicals at 05:50:09 UTC. The submission job found zero new URLs. There is no new path-specific receipt for either existing lesson. The December 16 worksheet release recorded 12 submissions at 04:30:27 UTC. The original news publication recorded 40 edition acknowledgements. The daily site limit of 1,200 inspections was exhausted before this update. Retain all active paths for inspection and the four holds for source review. Bing and Google indexing remain unconfirmed for these updates.
- At 2026-12-16T06:04:54Z the GA4 report returned **api-disabled**. Check Analytics Data API activation on the reporting project's identity and Viewer access to the intended property. Reconcile equal date ranges and filters before comparing traffic. Unavailable visits remain unknown.
- The latest observed alert and report job logs were 2026-12-16T06:04:54Z and 2026-12-16T06:04:54Z. Neither proves delivery. No changes to spending controls, scheduling or concurrency were made.

The next growth pass should reconcile the release, recheck daily news and extend source-backed worked practice. Continue the measured dashboard, provider, delivery, accessibility and access-control checks in the [master tracker](../content/completion/master-operations.json).
