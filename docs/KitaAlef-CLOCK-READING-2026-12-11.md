# Reading a clock

Two existing lessons now include a labeled analog clock with a keyboard-operated solution. The [hour and half-hour lesson](https://kitaalef.com/learn/clock-hour-half-hour) covers overlapping hands and hidden information. The [five-minute lesson](https://kitaalef.com/learn/clock-five-minute-steps) asks pupils to count intervals across twelve, plan a departure and split a game into equal periods.

Each lesson retains four problems and adds eight original Hebrew problems. Independent calculations for the additions are in [the clock tests](../tests/clock-practice.test.ts). Each review digest covers the question, answer and explanation. The clocks illustrate reading hours and half-hours, then five-minute intervals. Elapsed-time calculations are extension work for grade 3. [Primary standards, pages 16, 20 and 24](https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=16)

## Production verification

Release `e0568c50c7059dc82a17e2104d57ba336a054ff7` served both updated lessons. A signed-in learning account answered the graded question on each lesson and downloaded both protected eight-page A4 originals. For each file, questions 1–12 occupied three practice pages and were followed by three correspondingly numbered answer pages. All 24 prompts, answers and explanations matched their printed versions. We checked first-page watermarks and decoded all 16 footer QR codes to their canonical lesson URLs. Guests were denied both the original-download action and reuse of a signed link. [Production merge](https://github.com/oraskdev/eshkol/pull/371)

All 1,173 tests, TypeScript checks, the production build and the desktop, mobile and installed-app journeys passed. The exercises were readable at 320, 390, 430, 768 and 1440 px. Automated WCAG A/AA tests reported zero violations within the tested exercise sections and clock examples. All fourteen content sitemaps, the root index and the language sitemap passed validation. Both lessons appeared in the learning sitemap. Search indexing remains unconfirmed. [Handoff CI](https://github.com/oraskdev/eshkol/actions/runs/48892169542/job/150361258300) · [Production CI](https://github.com/oraskdev/eshkol/actions/runs/48894243790/job/150368481076)

The checked national administration routes and exports denied access both to guests and to signed-in ordinary learners. Classroom and super-admin permissions and suppression of small groups were exercised against an isolated database. An authenticated production super-admin session remains unverified.

Production returned December 11 as the modification date in the structured data and the learning sitemap for both lessons. The mobile app displayed its offline page after disconnection and restored the second lesson when connectivity returned.

## Remaining work

The national dashboard still needs a live privileged review. GA4 reporting and traffic growth require independent provider verification. No spending controls or provider settings changed.

The sixteen new exercises bring the accepted total from **2,129 to 2,145 of 50,000**. The remaining exercise gap is 47,855. The live report also counts 271 of 300 calendar and institution pages and 10,412 accepted public pages excluding news. The worksheet API reports 1,216 of 2,548 eligible difficulty cells at the minimum. Worksheet publication and print acceptance remain with the worksheet track. [Live coverage](https://kitaalef.com/api/learning/worksheet-coverage)

[Detailed release receipts](../content/completion/clock-reading-live.json)
