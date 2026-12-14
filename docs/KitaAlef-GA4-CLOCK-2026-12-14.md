# GA4 day boundaries and geometry practice

[Handoff PR](https://github.com/oraskdev/eshkol/pull/522) · [Continuous integration](https://github.com/oraskdev/eshkol/actions/runs/49239740976/job/151483104438)

## Release status

At 2026-12-14T08:12:10.370Z production served `63c26ee93e4a2a3fd12abeda298bddc5e61b3f3c`. The four lessons returned 200 with their own canonical links and a single entry each in the learning sitemap. None had the new practice hints. The latest failed Render deployment was `dep-dcfbmq0u01pc73b65se0`. Included build minutes were exhausted. No pending work is credited to the live totals.

## Do the reports cover the same hours?

National administrators can expand each of the three largest visible daily page view differences to compare the reporting windows. The site measures public views with consent in UTC. GA4 uses the time zone returned by the property. Each panel shows the start and exclusive end in UTC, the length of the property day and its overlap with the site day. Identical windows share one interval. An unknown clock or missing date leaves the hours unavailable.

The panel reuses closed dates that already pass the paired view privacy checks. It adds no tracking or provider calls. A difference between time zones can move views between dates. Daily totals alone cannot tell how much of the discrepancy it explains. Compare like metrics over the same period and check consent and page coverage separately. The GA4 active user count measures a different quantity from page views.

In a simulated Jerusalem property, December 1 ran from November 30 at 22:00 UTC to December 1 at 22:00 UTC. It shared 22 hours with the UTC day. Two differences of ten views in opposite directions cancelled in the total but appeared separately. The browser checked both intervals at all five widths and confirmed suppression of small counts. [Calendar tests](../tests/measurement-window.test.ts) cover 23 and 25 hour days, non-hour offsets, skipped dates, a missing midnight and unreported zones. These tests do not establish the live property's time zone or explain its actual traffic.

Across three pages of filtered results, the local build linked to 105 distinct self-canonical lessons with 1,236 questions and 516 hints. All card counts matched the destination sections. The library totals include prior work. No additional pages or tools have been credited.

## Practice for families

Each lesson adds 12 distinct Hebrew problems with a keyboard-operated hint and a worked solution in its protected PDF. The skills are mapped to Key Stage 3 of the English mathematics curriculum. The existing Hebrew grade bands are unchanged. Students check whether three lengths form a right triangle, compare a diagonal with the sum of two legs, find missing sides in similar triangles and convert angular units on maps. Independent checks use squared lengths, the Pythagorean theorem, proportions and base-60 arithmetic. NIST defines the angular units used in the final lesson.

Students can mark questions they tried and jump to the first unmarked prompt. This records no grade or account activity. The marks reset on reload and the controls disappear on print. Only prompts and optional hints are passed to the client component. Tests checked that the public responses contained none of the worked explanations.

| Grade | Existing lesson | Practice | Curriculum |
|---|---|---|---|
| 7–9 | [האם המשולש ישר־זווית? בודקים לפי המשפט ההפוך של פיתגורס](https://kitaalef.com/learn/pythagorean-converse-right-angle) | Checking for a right angle | [Key Stage 3](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#key-stage-3) |
| 7–9 | [קיצור דרך באלכסון: כמה מטרים חוסכים כשחוצים מגרש מלבני?](https://kitaalef.com/learn/pythagoras-diagonal-shortcut) | Diagonal paths and savings | [Key Stage 3](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#key-stage-3) |
| 8–9 | [ישר מקביל לבסיס: מוצאים צלע חסרה במשולשים דומים](https://kitaalef.com/learn/parallel-line-similar-triangles) | Parallel lines and similar triangles | [Key Stage 3](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#key-stage-3) |
| 7–9 | [מתרגמים קואורדינטה ממעלות ודקות למעלות עשרוניות](https://kitaalef.com/learn/degrees-minutes-seconds-map) | Degrees, arcminutes and arcseconds | [Key Stage 3](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#key-stage-3) · [NIST angular units](https://physics.nist.gov/cuu/Units/outside.html) |

The local production build and type check passed. All 1,433 tests passed. Independent calculations in [the test suite](../tests/middle-practice.test.ts) checked all 48 quantities. Full prompt, answer and explanation digests are in the [review record](../content/completion/middle-practice-answers.json).

At 320, 390, 430, 768 and 1440 pixels each of the four pages passed RTL layout checks. All 240 hint interactions worked from the keyboard. We checked the jump target at every width, then marked all 12, reopened one, tested print visibility and reloaded each lesson. A lesson without hints also showed attempt controls. Automated accessibility checks found no violations in the practice regions. This limited check does not certify entire pages.

Each signed candidate PDF had two existing pages, three question pages and three solution pages. We matched the printed text to all 48 questions, answers and explanations, compared the first-page previews and verified watermarks and canonical QR links on all 32 pages. The four live PDF controls still contained two pages each. Guests received 401, a different signed-in account 403 and the authorized account a private response with status 200. No originals or signed links are included here.

## National dashboard regression checks in the isolated build

The dashboard checks the exact last seven completed UTC days and four completed Monday to Sunday weeks against the schedule used by the existing worker. It displays publication counts, completed news cycles and editorial ledger charges. Missing reports and unavailable values remain distinct from measured zeroes. A change in news counts requires both adjacent periods. Raw payloads, traffic totals and account details are excluded from this view.

Open alerts display the threshold at measurement time. Unsupported records show a fallback message. The display omits traffic percentages and arbitrary reason text. Success messages in the existing runner identify a completed check only. They cannot confirm an email delivery.

Two isolated executions of the actual report and alert functions with PostgreSQL returned identical records, two closed reports and one open preview alert. We added a synthetic partial record and an invalid alert to exercise the fallback. Neither raw payload appeared in the response. The national dashboard showed the original recorded limit and the measured count. The report and alert regions passed automated accessibility and layout checks at five widths. Guests and classroom admins did not receive either section. [Report tests](../tests/closed-reports.test.ts) cover calendar boundaries, early collection, invalid values and privacy.

The existing national dashboard shows Bing click-through rates using the sum of clicks divided by the sum of impressions on dates where both measurements were reported. It counts usable dates, identifies incomplete and conflicting observations, and preserves measured zero clicks. Repeated identical observations are counted once. Zero impressions give no rate. A crawl snapshot before the selected period carries a warning. The panel reuses existing provider reads.

The private test database and offline provider fixture exercised a five-day window. Two dates contributed five clicks from 100 impressions, producing a 5% rate. The other dates had one missing click count, one conflict and one absent date. A duplicate had no effect. The previous crawl observation was labeled. The disconnected state was tested separately. The Bing and GA4 sections passed automated accessibility and layout checks at five widths. These are synthetic tests. Actual Bing access and traffic remain unverified.

The isolated build returned growth page and export status pairs of 307/307 for guests, 404/403 for classroom admins and 200/200 for national admins. The classroom search route returned only a denial message. A local Google fixture exercised missing rank, a page absent in the current window and zero measured clicks. Only national admins saw the report. We also checked the disconnected-provider state and the existing seven-day news display with simulated records. All five live anonymous requests redirected. Live authenticated analytics and provider data require revalidation on release.

## Measured totals and next checks

Production reports 2,238 guides, 2,030 lessons, 1,025 detailed explanations, 2,989 verified exercises, 301 tools and games, 300 calendar and institution pages and 10,512 distinct public pages excluding news. The remaining verified exercise gap is 47,011.

The worksheet automation retains exclusive ownership of batches. Its live catalogue has 5,624 URLs, 1,244 of 2,548 eligible cells and 335 of 637 unions at the minimum. A separate list holds 2,287 band and subject combinations for curriculum review. These pairs are excluded from the eligible totals. The sitemap index, 14 core maps and language map passed schema checks. Sitemap presence alone cannot establish indexing.

The [public news feed](https://kitaalef.com/rss/news.xml) contained 4 entries, including 1 dated December 13 in Israel. Its latest publication day was 2026-12-13. The feed links and standard news sitemap agreed exactly. Each article loaded with its own canonical URL and no HTML noindex directive. The recent news sitemap matched the items from the past 48 hours and their publication times. Over the seven completed Israel dates from 2026-12-07 through 2026-12-13, these public sources show 2 of the target 70 articles. Feed visibility alone cannot establish all publication or delivery outcomes.

After the next authorized rollout, confirm the deployed commit, verify the GA4 property time zone and displayed intervals in the national panel and repeat the practice and print checks, validate actual Bing, Search Console and GA4 reads and check scheduled news, digest and alert receipts. Keep the existing publishing queue, rollback and spending safeguards in place.

[Machine-readable evidence](../content/completion/ga4-clock-pending.json)
