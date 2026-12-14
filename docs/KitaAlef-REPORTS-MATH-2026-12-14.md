# National report history and middle school mathematics

[Handoff PR](https://github.com/oraskdev/eshkol/pull/514) · [Continuous integration](https://github.com/oraskdev/eshkol/actions/runs/49208214963/job/151381511305)

## Release status

At 2026-12-14T04:08:53.772Z production served `63c26ee93e4a2a3fd12abeda298bddc5e61b3f3c`. The four lessons returned 200 with their own canonical links and a single entry each in the learning sitemap. None had the new hints. The latest failed Render deployment was `dep-dcfbmq0u01pc73b65se0`. Included build minutes were exhausted. No pending work is credited to the live totals.

## Practice for families

Each lesson adds 12 distinct Hebrew problems with a keyboard-operated hint and a worked solution in its protected PDF. The skills are mapped to Key Stage 3 of the English mathematics curriculum. The existing Hebrew grade bands are unchanged. For example, students compare fixed coupons with percentage discounts, find the first shared beat, compare ring areas and distinguish measured frequencies from future probabilities.

Students can mark questions they tried and jump to the first unmarked prompt. This records no grade or account activity. The marks reset on reload and the controls disappear on print. Only prompts and optional hints are passed to the client component. Tests checked that the public responses contained none of the worked explanations.

| Grade | Existing lesson | Practice | Curriculum |
|---|---|---|---|
| 7–9 | [הנחה שנייה על מחיר שכבר השתנה](https://kitaalef.com/learn/order-of-discounts) | Successive discounts and fixed coupons | [Key Stage 3](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#key-stage-3) |
| 7–9 | [מתי שני מקצבים נפגשים? חזרה משותפת ונקודת התחלה](https://kitaalef.com/learn/rhythm-phase) | Shared rhythms and starting offsets | [Key Stage 3](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#key-stage-3) |
| 7–9 | [שטח עיגול: למה מכפילים את פאי בריבוע הרדיוס?](https://kitaalef.com/learn/circle-area-radius) | Circle area and approximation | [Key Stage 3](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#key-stage-3) |
| 7–9 | [חמש פעמים עץ ברצף: האם עכשיו תורו של פלי?](https://kitaalef.com/learn/gamblers-fallacy-coin-streak) | Independent tosses and observed frequencies | [Key Stage 3](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#key-stage-3) |

The local production build and type check passed. All 1,403 tests passed. Independent calculations in [the test suite](../tests/middle-practice.test.ts) checked all 48 quantities. Full prompt, answer and explanation digests are in the [review record](../content/completion/middle-practice-answers.json).

At 320, 390, 430, 768 and 1440 pixels each of the four pages passed RTL layout checks. All 240 hint interactions worked from the keyboard. We checked the jump target at every width, then marked all 12, reopened one, tested print visibility and reloaded each lesson. A lesson without hints also showed attempt controls. Automated accessibility checks found no violations in the practice regions. This limited check does not certify entire pages.

Each signed candidate PDF had two existing pages, three question pages and three solution pages. We matched the printed text to all 48 questions, answers and explanations, compared the first-page previews and verified watermarks and canonical QR links on all 32 pages. The four live PDF controls still contained two pages each. Guests received 401, a different signed-in account 403 and the authorized account a private response with status 200. No originals or signed links are included here.

## National dashboard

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

After the next authorized rollout, confirm the deployed commit, repeat the four lesson and print checks, validate actual Bing, Search Console and GA4 reads and check scheduled news, digest and alert receipts. Keep the existing publishing queue, rollback and spending safeguards in place.

[Machine-readable evidence](../content/completion/reports-math-pending.json)
