# Google inspection history and decimal grids

## National dashboard

A new section on the private growth page shows the latest stored UTC snapshot and six preceding dates. The list separates the number of sitemap URLs, checked URLs, known indexed URLs and unchecked URLs. It shows an explicit gap for a missing day, a dash when nothing has been inspected, and zero when inspections yielded no indexed results. The snapshot update time describes the summary. Individual URLs may have been inspected on different dates. A summary that is at least 48 hours old carries a warning. No additional provider requests are made by this feature.

An isolated database test checked an empty history, missing dates, zero, staleness and a snapshot with 100 URLs, 70 checked, 39 known indexed and 30 unchecked. A database read failure has a separate unavailable message. [Coverage tests](../tests/indexing-trend.test.ts)

## Practice

The [decimal comparison lesson](https://kitaalef.com/learn/decimal-comparison) compares tenths and hundredths using two equal grids in the existing grades 4–6 catalogue band. The [grade five workshop](https://kitaalef.com/learn/decimal-place-workshop) combines shaded cells into full rows and demonstrates regrouping. Both have keyboard controls, text descriptions and links to one another. Each adds twelve new tasks. The two enhanced lessons keep their URLs and the diagrams earn no separate tool or exercise credit.

[Arithmetic checks](../tests/decimal-practice.test.ts) cover all 24 solutions, including comparisons with different reference quantities and place value changes across whole units. Review hashes bind the answers to the prompts and reasoning. [Grade 4 standards 4.NF.C.6–7](https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=31) cover decimal notation and comparison. [Grade 5 standards 5.NBT.A.1 and 5.NBT.B.7](https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=35) cover place values and decimal arithmetic. Printed numbers were checked by glyph position where the PDF represents numeric answers directly.

## Production verification

Render deployment `dep-dcee7lmq1p3s73cdgde0` went live at 2026-12-12T06:21:37.594667Z. Release `4ec446889fe36adc8153515daa3a3df3797f68ae` served both updated lessons. A signed-in learning account answered the graded question on each lesson and downloaded both protected eight-page A4 originals. For each file, questions 1–12 occupied three practice pages and were followed by three correspondingly numbered answer pages. All 24 prompts, answers and explanations matched their printed versions. We checked first-page watermarks and decoded all 16 footer QR codes to their canonical lesson URLs. Guests were denied both the original-download action and reuse of a signed link. [Production merge](https://github.com/oraskdev/eshkol/pull/392)

All 1,197 tests, TypeScript checks, the production build and the desktop, mobile and installed-app journeys passed. The exercises were readable at 320, 390, 430, 768 and 1440 px. Automated WCAG A/AA tests reported zero violations within the tested exercise sections and decimal grids. All fourteen content sitemaps, the root index and the language sitemap passed validation. Both lessons appeared in the learning sitemap. Indexing of these two lesson URLs remains unconfirmed. [Handoff CI](https://github.com/oraskdev/eshkol/actions/runs/48938476380/job/150517434900) · [Production CI](https://github.com/oraskdev/eshkol/actions/runs/48939557289/job/150520931119)

The checked national administration routes and exports denied access both to guests and to signed-in ordinary learners. Classroom and super-admin permissions and suppression of small groups were exercised against an isolated database. An authenticated production super-admin session remains unverified.

Production returned December 12 as the modification date in the structured data and the learning sitemap for both lessons. The mobile app displayed its offline page after disconnection and restored the second lesson when connectivity returned.

## Remaining work

An isolated test confirmed that missing GA4 data displays a check time and no counts. The national dashboard still needs a live privileged review. GA4 reporting and traffic growth require independent provider verification. No spending controls or provider settings changed.

The 24 new exercises bring the accepted total from **2,265 to 2,289 of 50,000**. The remaining exercise gap is 47,711. The live report also counts 271 of 300 calendar and institution pages and 10,412 accepted public pages excluding news. The worksheet API reports 1,216 of 2,548 eligible difficulty cells at the minimum. Worksheet publication and print acceptance remain with the worksheet track. [Live coverage](https://kitaalef.com/api/learning/worksheet-coverage)

[Detailed release receipts](../content/completion/decimal-grids-live.json)
