# National traffic exports and fraction strips

## Reporting change

The national CSV now uses the chart’s five-visitor minimum for consented page views. A missing day and a suppressed day have distinct labels and blank counts. The original five columns retain their order, followed by `visibility` and `utc_day_state`. The filename includes the date range. Partial UTC days are flagged. Traffic totals sum only visible days, and no visible days means an unavailable total. Page, device, country and source breakdowns also exclude small groups. Account and action counts cover the selected period independently.

The isolated database test verified two visible days with 16 combined views, one day with four visitors, one gap, a small source and a private page. The national CSV contained only the 16 visible views in the summary. A suppressed-only day had no counts in its traffic summary. Tests checked guest and classroom denial and authorized access for a test super-admin. [UTC and privacy tests](../tests/traffic-days.test.ts)

## Practice

The [unlike denominators lesson](https://kitaalef.com/learn/add-fractions-unlike-denominators) demonstrates how to subdivide two equal strips and combine their marked parts. The [mixed number lesson](https://kitaalef.com/learn/mixed-number-improper-fraction) shows how to separate whole units and count the remaining pieces. Both support keyboard navigation and text explanations. Each adds twelve new tasks. These are enhancements to two existing pages. The controls do not count as tools or exercises.

The lessons retain their grade 4–6 catalogue band. The unlike-denominator practice is specifically labelled for grades 5–6 on screen and in print. [Independent arithmetic checks](../tests/fraction-practice.test.ts) cover all 24 results. Review hashes bind answers to their prompts and explanations. [Grade 4 standard 4.NF.B.3](https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=30) covers mixed numbers. [Grade 5 standards 5.NF.A.1–2](https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=36) cover unlike denominators and word problems. The print review checked the position of glyphs within example equations on the first two pages of each file.

## Production verification

Render deployment `dep-dcedbam8bjmc73fv13rg` went live at 2026-12-12T05:20:13.160988Z. Release `9699d90a718ab7cc3abb3a475a60fbd394f4f0ff` served both updated lessons. A signed-in learning account answered the graded question on each lesson and downloaded both protected eight-page A4 originals. For each file, questions 1–12 occupied three practice pages and were followed by three correspondingly numbered answer pages. All 24 prompts, answers and explanations matched their printed versions. We checked first-page watermarks and decoded all 16 footer QR codes to their canonical lesson URLs. Guests were denied both the original-download action and reuse of a signed link. [Production merge](https://github.com/oraskdev/eshkol/pull/389)

All 1,192 tests, TypeScript checks, the production build and the desktop, mobile and installed-app journeys passed. The exercises were readable at 320, 390, 430, 768 and 1440 px. Automated WCAG A/AA tests reported zero violations within the tested exercise sections and fraction diagrams. All fourteen content sitemaps, the root index and the language sitemap passed validation. Both lessons appeared in the learning sitemap. Indexing of these two lesson URLs remains unconfirmed. [Handoff CI](https://github.com/oraskdev/eshkol/actions/runs/48932850716/job/150499089536) · [Production CI](https://github.com/oraskdev/eshkol/actions/runs/48934122012/job/150503201296)

The checked national administration routes and exports denied access both to guests and to signed-in ordinary learners. Classroom and super-admin permissions and suppression of small groups were exercised against an isolated database. An authenticated production super-admin session remains unverified.

Production returned December 12 as the modification date in the structured data and the learning sitemap for both lessons. The mobile app displayed its offline page after disconnection and restored the second lesson when connectivity returned.

## Remaining work

An isolated test confirmed that missing GA4 data displays a check time and no counts. The national dashboard still needs a live privileged review. GA4 reporting and traffic growth require independent provider verification. No spending controls or provider settings changed.

The 24 new exercises bring the accepted total from **2,241 to 2,265 of 50,000**. The remaining exercise gap is 47,735. The live report also counts 271 of 300 calendar and institution pages and 10,412 accepted public pages excluding news. The worksheet API reports 1,216 of 2,548 eligible difficulty cells at the minimum. Worksheet publication and print acceptance remain with the worksheet track. [Live coverage](https://kitaalef.com/api/learning/worksheet-coverage)

[Detailed release receipts](../content/completion/fraction-strips-live.json)
