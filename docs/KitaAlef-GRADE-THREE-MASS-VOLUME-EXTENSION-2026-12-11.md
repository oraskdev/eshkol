# Grade 3 mass and liquid-volume practice

Two existing Hebrew lessons now have twelve exercises apiece. The mass lesson asks children to balance an incomplete set of weights, read a dial between marked values, compare an estimate with a measurement and explain an incorrect calculation. In the liquid-volume lesson children read tank markings, infer a starting volume, compare two estimates and plan deliveries with a capacity limit. Each problem has a worked solution. [Mass practice](https://kitaalef.com/learn/grade-three-balance-a-parcel#measurement-practice) · [Liquid-volume practice](https://kitaalef.com/learn/grade-three-water-deliveries#measurement-practice)

The tasks draw on the Grade 3 objectives for measuring mass and liquid volume and for solving whole-number problems. We checked the quantities and units independently and bound each verified answer to its prompt and explanation. The standard supplies the learning objective. The Hebrew questions are original. [Common Core Mathematics, Grade 3](https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=25)

## Production verification

Release `848c7fda07436e1cbc9e446bd3a4c1b638b5cbb2` served both updated lessons. A signed-in learning account answered the graded question on each lesson and downloaded both protected eight-page A4 originals. For each file, questions 1–12 occupied three practice pages and were followed by three correspondingly numbered answer pages. All 24 prompts, answers and explanations matched their printed versions. We checked first-page watermarks and decoded all 16 footer QR codes to their canonical lesson URLs. Guests were denied both the original-download action and reuse of a signed link. [Production merge](https://github.com/oraskdev/eshkol/pull/350)

All 1,166 tests, TypeScript checks, the production build and the desktop, mobile and installed-app journeys passed. The exercises were readable at 320, 390, 430, 768 and 1440 px. Automated WCAG A/AA tests reported zero violations within the tested exercise sections. All fourteen content sitemaps, the root index and the language sitemap passed validation. Both lessons appeared in the learning sitemap. Search indexing remains unconfirmed. [Production CI](https://github.com/oraskdev/eshkol/actions/runs/48820981108/job/150109408881)

The checked national administration routes and exports denied access both to guests and to signed-in ordinary learners. Classroom and super-admin permissions and suppression of small groups were exercised against an isolated database. An authenticated production super-admin session remains unverified.

## GA4 comparison

The national dashboard links administrators to the Google Analytics Data API when Google reports that the API is disabled. If Google supplies a numeric project identifier, the link opens that project. An isolated signed-in super-admin session verified the destination and classroom access boundary. The production provider last reported **api-disabled** at 2026-12-11T16:22:19.208572739Z. A Google Cloud project administrator must enable the Analytics Data API before the production dashboard can read GA4 totals. [Private GA4 comparison](https://kitaalef.com/admin/growth#ga4-heading)

## Remaining work

The sixteen new exercises bring the accepted total from **2,073 to 2,089 of 50,000**. The remaining exercise gap is 47,911. The live report also counts 265 of 300 calendar and institution pages and 10,406 accepted public pages excluding news. The worksheet API reports 1,216 of 2,548 eligible difficulty cells at the minimum. Worksheet publication and print acceptance remain with the worksheet track. [Live coverage](https://kitaalef.com/api/learning/worksheet-coverage)

[Detailed release receipts](../content/completion/grade-three-mass-volume-extension-live.json)
