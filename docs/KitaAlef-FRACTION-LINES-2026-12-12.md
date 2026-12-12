# Fractions on the number line

In the [comparison lesson](https://kitaalef.com/learn/fraction-benchmark), pupils choose a fraction below, at or above one half. The [equivalence lesson](https://kitaalef.com/learn/equivalent-fractions-number-line) shows how halving every interval doubles the numerator and denominator while keeping the marked position fixed. The two pages link to each other. Both use equal unit lengths, text equivalents, keyboard controls and explanations that close on a new selection.

These existing Hebrew lessons for grades 4–6 each gained twelve worked tasks. They address different-sized wholes, strict comparisons and locating common points. The [independent arithmetic tests](../tests/fraction-practice.test.ts) check the answers and bind each review to its question, answer and explanation. [Grade 4 standards 4.NF.A.1 and 4.NF.A.2, page 30](https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=30)

## Reading order in Hebrew

The original example displayed the correct source text in the wrong visual order. The rendering fix keeps each full fraction equation together within Hebrew text. We checked the horizontal positions of the actual printed glyphs on pages one and two for `3/4 = 6/8` and `2/3 = 8/12`. The corresponding browser check covered the first example. We also confirmed that question pages and answer pages have fraction-specific headings.

## Production verification

Render deployment `dep-dcebms5bedkc73bl2k90` went live at 2026-12-12T03:27:36.13479Z. Release `f5d9bc01f7fe6018aca315617921f0c674b581d8` served both updated lessons. A signed-in learning account answered the graded question on each lesson and downloaded both protected eight-page A4 originals. For each file, questions 1–12 occupied three practice pages and were followed by three correspondingly numbered answer pages. All 24 prompts, answers and explanations matched their printed versions. We checked first-page watermarks and decoded all 16 footer QR codes to their canonical lesson URLs. Guests were denied both the original-download action and reuse of a signed link. [Production merge](https://github.com/oraskdev/eshkol/pull/383)

All 1,182 tests, TypeScript checks, the production build and the desktop, mobile and installed-app journeys passed. The exercises were readable at 320, 390, 430, 768 and 1440 px. Automated WCAG A/AA tests reported zero violations within the tested exercise sections and fraction diagrams. All fourteen content sitemaps, the root index and the language sitemap passed validation. Both lessons appeared in the learning sitemap. Search indexing remains unconfirmed. [Handoff CI](https://github.com/oraskdev/eshkol/actions/runs/48922319755/job/150464280090) · [Production CI](https://github.com/oraskdev/eshkol/actions/runs/48923664095/job/150468731691)

The checked national administration routes and exports denied access both to guests and to signed-in ordinary learners. Classroom and super-admin permissions and suppression of small groups were exercised against an isolated database. An authenticated production super-admin session remains unverified.

Production returned December 12 as the modification date in the structured data and the learning sitemap for both lessons. The mobile app displayed its offline page after disconnection and restored the second lesson when connectivity returned.

## Remaining work

An isolated test confirmed that missing GA4 data displays a check time and no counts. The national dashboard still needs a live privileged review. GA4 reporting and traffic growth require independent provider verification. No spending controls or provider settings changed.

The 24 new exercises bring the accepted total from **2,193 to 2,217 of 50,000**. The remaining exercise gap is 47,783. The live report also counts 271 of 300 calendar and institution pages and 10,412 accepted public pages excluding news. The worksheet API reports 1,216 of 2,548 eligible difficulty cells at the minimum. Worksheet publication and print acceptance remain with the worksheet track. [Live coverage](https://kitaalef.com/api/learning/worksheet-coverage)

[Detailed release receipts](../content/completion/fraction-lines-live.json)
