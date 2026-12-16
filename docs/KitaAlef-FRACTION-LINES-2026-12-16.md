# Reading fractions on a number line

16 December 2026 · [Release #586](https://github.com/oraskdev/eshkol/pull/586) · [Evidence](../content/completion/fraction-lines-dec16-live.json) · Verified at 2026-12-16T01:29:29.923778+00:00

Students in grades 4–6 can [compare a fraction with one half](https://kitaalef.com/learn/fraction-benchmark#fraction-lines) and [find equivalent fractions](https://kitaalef.com/learn/equivalent-fractions-number-line#fraction-lines). The first question asks where a dot lies relative to a midpoint. The second asks how many smaller intervals remain between a square and one. Each choice gives a reason. Switching fractions clears the prior answer. The activity keeps choices in browser memory.

Both lessons use the same unit length on both lines. The practice extends [4.NF.1 and 4.NF.2](https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=30). A student who counts the marks instead of the intervals can check the end points against the diagram. Twelve new problems per lesson each have a hint, an answer and a worked explanation. The two existing URLs now contain 48 print problems together. Only **24** were added to the accepted count. No new page, tool, worksheet or feedback choice received credit.

## Release checks

- Production commit `6958ef5b1f75c73b8b33a22ee0ae2ff40a4ca874` appeared in Render deployment `dep-dcgu9v6k1f9s73b893jg` and the live progress endpoint. Both Git branches matched this commit before the evidence update. The previous release was `b7ddd2f302bfd4ff346db8e51b2a0f984c69d1b4`. The earlier branch difference was documentation only. No open pull request was found at intake. The daily-news55 work had merged in #544.
- The progress endpoint returned HTTP 502 on four probes between 01:26:31 and 01:27:26 UTC. It served the new release by 01:27:46 UTC. These probes do not measure total site downtime.
- TypeScript and 1,533 tests passed locally. The [GitHub job](https://github.com/oraskdev/eshkol/actions/runs/49687415123/job/153052201555) checked the production build and browser journeys. Regression coverage includes switching examples after an answer.
- Both live lesson panels passed keyboard, touch target, horizontal overflow and scoped automated accessibility checks at 320, 390, 430, 768 and 1,440 px. An installed Chromium PWA opened both in standalone mode. Device-specific testing on iOS and Android remains open.
- Both lesson searches found the canonical page. The reciprocal links, visible questions and hints, titles, descriptions, indexing directives, and December 16 sitemap dates matched. The worked explanations were absent from public HTML.
- Both protected originals returned a non-cacheable PDF for the requesting account. A guest received 401 and a second account received 403. Verified the prompt, answer and explanation for all 48 problems. Both public WebP previews matched page one. All 28 A4 pages had watermarks and a QR footer resolving to the correct lesson URL. No signed links or private screenshots are in the evidence.
- Anonymous access to the growth dashboard, export and search report redirected to login. Authenticated national dashboard and recipient delivery still require direct observation.

## Public counts

| Inventory | Verified | Goal | Remaining |
|---|---:|---:|---:|
| Reviewed guides | 2,246 | 2,000 | 0 |
| Lessons | 2,046 | 2,000 | 0 |
| Detailed explanations | 1,025 | 1,000 | 0 |
| Worked exercises | 3,853 | 50,000 | 46,147 |
| Tools and games | 302 | 300 | 0 |
| Calendar and institution pages | 300 | 300 | 0 |
| Distinct accepted education URLs excluding news | 10,729 | 9,600 | 0 |

The homepage displayed 2,046 lessons, 5,816 worksheets, 2,258 guides, 400 coloring pages and 32 games at five widths. The homepage includes 12 guides outside the reviewed subset. Improving existing lessons leaves these five counts unchanged.

The independent worksheet audit found 1,316 of 2,548 eligible difficulty cells at ten or more, 1,232 below target and 306 empty. Of 637 eligible pairs, 350 had at least ten unique URLs across all levels. The worksheet automation retains that work.

## News and search

The Jerusalem date was December 16. All ten stories were already live at the start. After release, [Hebrew](https://kitaalef.com/news), [English](https://kitaalef.com/en/news), [Arabic](https://kitaalef.com/ar/news) and [Russian](https://kitaalef.com/ru/news) each had ten editions. No missing translations or extra stories. Checked ten primary sources, four catalogs, RSS, bylines in visible text and structured data, reciprocal language links, dates, the regular and 48-hour news maps (120 and 116 entries), 30 image references and eight searches. Ten December 17 leads passed source URL and timestamp checks only. Recheck relevance, freshness and corrections before assigning them.

The sitemap index, 14 content maps and the language map passed validation. The inventory contained 11,414 distinct URLs. Discovery passed for 427 active paths including both lessons. Four withdrawn editions still returned 404 and remain separate.

- The last observed Search Console sitemap submission was 2026-12-15T06:49:55Z. At 2026-12-16T01:13:49Z the inspection job recorded 150 checks and 3371/11414 indexed in the aggregate. This does not confirm either updated lesson.
- IndexNow deduplicates by URL. There is no new path-specific receipt for either existing lesson. The previous release recorded 40 edition acknowledgements. Retain all active paths for inspection and the four holds for source review. Bing and Google indexing remain unconfirmed for these updates.
- At 2026-12-16T01:27:33Z the GA4 report returned **api-disabled**. Check Analytics Data API activation on the reporting project's identity and Viewer access to the intended property. Reconcile equal date ranges and filters before comparing traffic. Unavailable visits remain unknown.
- The latest observed alert and report job logs were 2026-12-16T01:27:34Z and 2026-12-16T01:27:34Z. Neither proves delivery. No changes to spending controls, scheduling or concurrency were made.

The next growth pass should reconcile the release, recheck daily news and extend source-backed worked practice. Continue the measured dashboard, provider, delivery, accessibility and access-control checks in the [master tracker](../content/completion/master-operations.json).
