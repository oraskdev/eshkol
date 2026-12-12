# Measuring length with equal units

The [first grade model](https://kitaalef.com/learn/grade-one-repeat-a-length-unit) covers an eight-square strip with cards of length one, two or four squares. The [offset ruler](https://kitaalef.com/learn/offset-ruler-length) moves the same six-centimetre strip from zero to three or five, so learners can check why reading only the final mark gives a wrong answer. Keyboard trials verified that the cards meet exactly, the strip stays the same length, and each selected setting has a matching text explanation.

Each lesson retains four exercises and adds eight original Hebrew problems. The [length checks](../tests/measurement-practice.test.ts) independently calculate the answers. Each review digest covers the prompt, answer and explanation. First graders count equal units. The second lesson includes comparison, hidden endpoints and extension work for grades 2–4. [Primary mathematics standards, pages 16 and 20](https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=16)

## Production verification

Release `e322d2d52ed2b38035fa490bf6901ac7edfe1b86` served both updated lessons. A signed-in learning account answered the graded question on each lesson and downloaded both protected eight-page A4 originals. For each file, questions 1–12 occupied three practice pages and were followed by three correspondingly numbered answer pages. All 24 prompts, answers and explanations matched their printed versions. We checked first-page watermarks and decoded all 16 footer QR codes to their canonical lesson URLs. Guests were denied both the original-download action and reuse of a signed link. [Production merge](https://github.com/oraskdev/eshkol/pull/374)

All 1,174 tests, TypeScript checks, the production build and the desktop, mobile and installed-app journeys passed. The exercises were readable at 320, 390, 430, 768 and 1440 px. Automated WCAG A/AA tests reported zero violations within the tested exercise sections and length models. All fourteen content sitemaps, the root index and the language sitemap passed validation. Both lessons appeared in the learning sitemap. Search indexing remains unconfirmed. [Handoff CI](https://github.com/oraskdev/eshkol/actions/runs/48901351632/job/150392917118) · [Production CI](https://github.com/oraskdev/eshkol/actions/runs/48903179836/job/150399189901)

The checked national administration routes and exports denied access both to guests and to signed-in ordinary learners. Classroom and super-admin permissions and suppression of small groups were exercised against an isolated database. An authenticated production super-admin session remains unverified.

Production returned December 11 as the modification date in the structured data and the learning sitemap for both lessons. The mobile app displayed its offline page after disconnection and restored the second lesson when connectivity returned.

## Remaining work

The national dashboard still needs a live privileged review. GA4 reporting and traffic growth require independent provider verification. No spending controls or provider settings changed.

The sixteen new exercises bring the accepted total from **2,145 to 2,161 of 50,000**. The remaining exercise gap is 47,839. The live report also counts 271 of 300 calendar and institution pages and 10,412 accepted public pages excluding news. The worksheet API reports 1,216 of 2,548 eligible difficulty cells at the minimum. Worksheet publication and print acceptance remain with the worksheet track. [Live coverage](https://kitaalef.com/api/learning/worksheet-coverage)

[Detailed release receipts](../content/completion/length-explorer-live.json)
