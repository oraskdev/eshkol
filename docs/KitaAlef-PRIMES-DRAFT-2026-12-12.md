# Prime numbers and news draft review

## News checks

Eligible drafts now receive instructions to supply evidence from at least two different paragraphs, including the required lengths for excerpts, sections and introduction. Previously the instructions permitted fewer excerpts than the publication check required. This mismatch alone cannot explain a historical hold.

The worker records the first failure using eight fixed categories. These cover a declined story, incomplete structure, unknown learning resource, restricted content, missing excerpt, insufficient paragraph coverage, repetition or overlap, and invalid date format. The national dashboard shows predefined labels with grouped counts. Existing generic holds stay separate. Independent review, spending gates and retry eligibility are unchanged. No publication is credited for a draft. The existing worker had no fresh candidate immediately after deployment. A live draft under the revised instructions remains unverified.

[Grouping checks](../tests/news-review.test.ts) cover all new categories and retry labels. [Worker tests](../tests/institution-news.test.ts) check failed drafts and a successful two-stage review with fixtures. A private isolated browser test counted nine holds across seven categories, excluding three out-of-scope records. No raw reason or private note from the fixture appeared in the HTML.

## Practice

The [sieve](https://kitaalef.com/learn/sieve-primes-to-fifty) demonstrates why 49 survives the first three stages and is removed by seven. The [factor tree](https://kitaalef.com/learn/prime-factor-tree) shows which branches need another split and why repeated factors matter. Both lessons retain their grades 4–6 catalogue band. Each adds twelve worked problems. No new pages or tools were counted.

[Answer checks](../tests/prime-practice.test.ts) enumerate divisors, filter composites, count factor pairs and test inverse problems. Hashes bind the answers to prompts and explanations. [Grade 4 standard 4.OA.B.4](https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=29) addresses factor pairs, multiples, and determining whether a number through 100 is prime or composite. Factor trees and square completion extend that foundation.

## Production verification

Render deployment `dep-dcegrvp5efls738qha30` went live at 2026-12-12T09:20:35.984689Z. Release `bc9f53cde8691c56a295d7939660a7326a7e532d` served both updated lessons. A signed-in learning account answered the graded question on each lesson and downloaded both protected eight-page A4 originals. For each file, questions 1–12 occupied three practice pages and were followed by three correspondingly numbered answer pages. All 24 prompts, answers and explanations matched their printed versions. We checked first-page watermarks and decoded all 16 footer QR codes to their canonical lesson URLs. Guests were denied both the original-download action and reuse of a signed link. [Production merge](https://github.com/oraskdev/eshkol/pull/401)

All 1,212 tests, TypeScript checks, the production build and the desktop, mobile and installed-app journeys passed. The exercises were readable at 320, 390, 430, 768 and 1440 px. Automated WCAG A/AA tests reported zero violations within the tested exercise sections and prime number activities. All fourteen content sitemaps, the root index and the language sitemap passed validation. Both lessons appeared in the learning sitemap. Indexing of these two lesson URLs remains unconfirmed. [Handoff CI](https://github.com/oraskdev/eshkol/actions/runs/48954396950/job/150568861624) · [Production CI](https://github.com/oraskdev/eshkol/actions/runs/48955624887/job/150572809055)

The checked national administration routes and exports denied access both to guests and to signed-in ordinary learners. Classroom and super-admin permissions and suppression of small groups were exercised against an isolated database. An authenticated production super-admin session remains unverified.

Production returned December 12 as the modification date in the structured data and the learning sitemap for both lessons. The mobile app displayed its offline page after disconnection and restored the second lesson when connectivity returned.

## Remaining work

An isolated test confirmed that missing GA4 data displays a check time and no counts. The national dashboard still needs a live privileged review. GA4 reporting and traffic growth require independent provider verification. No spending controls or provider settings changed.

The 24 new exercises bring the accepted total from **2,337 to 2,361 of 50,000**. The remaining exercise gap is 47,639. The live report also counts 271 of 300 calendar and institution pages and 10,412 accepted public pages excluding news. The worksheet API reports 1,216 of 2,548 eligible difficulty cells at the minimum. Worksheet publication and print acceptance remain with the worksheet track. [Live coverage](https://kitaalef.com/api/learning/worksheet-coverage)

[Detailed release receipts](../content/completion/primes-draft-live.json)
