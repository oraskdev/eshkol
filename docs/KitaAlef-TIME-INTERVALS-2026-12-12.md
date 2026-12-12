# Time intervals and GA4 reporting

The [midnight lesson](https://kitaalef.com/learn/clock-midnight) divides each of three continuous journeys at midnight. The [hourglass lesson](https://kitaalef.com/learn/hourglass-events) displays emptying events for three pairs of timers and shows when both timers finish together. The diagrams support keyboard selection, text equivalents and worked solutions. Changing the setting closes the previous explanation.

The Grade 4–6 lessons retain four problems each and add eight each. The [arithmetic tests](../tests/clock-practice.test.ts) calculate the new answers independently. Each review digest covers the prompt, answer and explanation. Time intervals follow 4.MD.A.2. The common multiple task is an extension for Grade 6 under 6.NS.B.4. [Primary standards, pages 31 and 42](https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=31)

## Private analytics

The GA4 panel now shows the date range and UTC check timestamp even when no counts are available. Successful reports use the property time zone at check time to flag an unfinished or future end date. The panel indicates sampling and possible privacy threshold effects when reported by Google. No new provider requests or visitor identifiers were added. [Google Analytics report metadata](https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/ResponseMetaData)

The unit tests used provider fixtures and checked the same instant in different time zones. In the isolated super-admin view a missing connection displayed the check time without presenting unavailable metrics as zero. These checks do not establish live provider connectivity.

## Production verification

Render deployment `dep-dceaooh5efls738ku2k0` went live at 2026-12-12T02:24:04.846796Z. Release `5f5e90da129ea37d81021bb97c672183b0bb0a0e` served both updated lessons. A signed-in learning account answered the graded question on each lesson and downloaded both protected eight-page A4 originals. For each file, questions 1–12 occupied three practice pages and were followed by three correspondingly numbered answer pages. All 24 prompts, answers and explanations matched their printed versions. We checked first-page watermarks and decoded all 16 footer QR codes to their canonical lesson URLs. Guests were denied both the original-download action and reuse of a signed link. [Production merge](https://github.com/oraskdev/eshkol/pull/380)

All 1,178 tests, TypeScript checks, the production build and the desktop, mobile and installed-app journeys passed. The exercises were readable at 320, 390, 430, 768 and 1440 px. Automated WCAG A/AA tests reported zero violations within the tested exercise sections and time diagrams. All fourteen content sitemaps, the root index and the language sitemap passed validation. Both lessons appeared in the learning sitemap. Search indexing remains unconfirmed. [Handoff CI](https://github.com/oraskdev/eshkol/actions/runs/48915730601/job/150442108686) · [Production CI](https://github.com/oraskdev/eshkol/actions/runs/48917210159/job/150447081032)

The checked national administration routes and exports denied access both to guests and to signed-in ordinary learners. Classroom and super-admin permissions and suppression of small groups were exercised against an isolated database. An authenticated production super-admin session remains unverified.

Production returned December 12 as the modification date in the structured data and the learning sitemap for both lessons. The mobile app displayed its offline page after disconnection and restored the second lesson when connectivity returned.

## Remaining work

The national dashboard still needs a live privileged review. GA4 reporting and traffic growth require independent provider verification. No spending controls or provider settings changed.

The sixteen new exercises bring the accepted total from **2,177 to 2,193 of 50,000**. The remaining exercise gap is 47,807. The live report also counts 271 of 300 calendar and institution pages and 10,412 accepted public pages excluding news. The worksheet API reports 1,216 of 2,548 eligible difficulty cells at the minimum. Worksheet publication and print acceptance remain with the worksheet track. [Live coverage](https://kitaalef.com/api/learning/worksheet-coverage)

[Detailed release receipts](../content/completion/time-intervals-live.json)
