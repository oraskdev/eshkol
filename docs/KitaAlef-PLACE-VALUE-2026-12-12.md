# Google inspection results by section and place value practice

## National dashboard

The latest stored Google inspection summary now groups URLs by section. Checked URLs without a positive indexing verdict include inspection errors. Unchecked URLs are counted separately and never used as evidence of a Google rejection. Each section includes its total URLs, checked, indexed, unconfirmed and pending counts. An independent list shows the sitewide outcomes without assigning sitewide causes to individual sections. If either breakdown disagrees with the stored totals the panel marks that breakdown unavailable. No extra requests are sent to Google.

An isolated database test used 100 URLs, 70 checked, 39 known indexed and 30 unchecked. The lessons section had 30 checked URLs without confirmation, the tools section had one and the news section had no inspections. The sitewide breakdown included 27 discovered URLs and four inspection errors. [Reconciliation tests](../tests/inspection-breakdown.test.ts) cover incomplete data and unknown categories.

## Practice

The [rounding lesson](https://kitaalef.com/learn/rounding-estimate-sum) uses a number line to compare distances and resolve ties. The [powers of ten lesson](https://kitaalef.com/learn/decimal-times-ten-hundred-thousand) shows digits before and after multiplication by 10, 100 or 1000. Both retain their grades 4–6 catalogue band. The multiplication activity is labelled for grades 5–6 on screen and in print. Each lesson adds twelve tasks. No additional tools or pages are counted.

[Independent arithmetic checks](../tests/place-practice.test.ts) cover all 24 solutions, including inverse rounding ranges and unit conversions. Review hashes bind the answers to the prompts and reasoning. [Grade 4 standard 4.NBT.A.3](https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=29) covers rounding whole numbers. [Grade 5 standard 5.NBT.A.2](https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=35) covers decimal multiplication by powers of ten. We checked printed examples by glyph position.

## Production verification

Render deployment `dep-dcef6gflk1mc73brllcg` went live at 2026-12-12T07:26:12.011852Z. Release `c05bfa4960b45b28b1167717919cf39c3a648ffa` served both updated lessons. A signed-in learning account answered the graded question on each lesson and downloaded both protected eight-page A4 originals. For each file, questions 1–12 occupied three practice pages and were followed by three correspondingly numbered answer pages. All 24 prompts, answers and explanations matched their printed versions. We checked first-page watermarks and decoded all 16 footer QR codes to their canonical lesson URLs. Guests were denied both the original-download action and reuse of a signed link. [Production merge](https://github.com/oraskdev/eshkol/pull/395)

All 1,202 tests, TypeScript checks, the production build and the desktop, mobile and installed-app journeys passed. The exercises were readable at 320, 390, 430, 768 and 1440 px. Automated WCAG A/AA tests reported zero violations within the tested exercise sections and place value models. All fourteen content sitemaps, the root index and the language sitemap passed validation. Both lessons appeared in the learning sitemap. Indexing of these two lesson URLs remains unconfirmed. [Handoff CI](https://github.com/oraskdev/eshkol/actions/runs/48944244796/job/150536187219) · [Production CI](https://github.com/oraskdev/eshkol/actions/runs/48945439031/job/150540044345)

The checked national administration routes and exports denied access both to guests and to signed-in ordinary learners. Classroom and super-admin permissions and suppression of small groups were exercised against an isolated database. An authenticated production super-admin session remains unverified.

Production returned December 12 as the modification date in the structured data and the learning sitemap for both lessons. The mobile app displayed its offline page after disconnection and restored the second lesson when connectivity returned.

## Remaining work

An isolated test confirmed that missing GA4 data displays a check time and no counts. The national dashboard still needs a live privileged review. GA4 reporting and traffic growth require independent provider verification. No spending controls or provider settings changed.

The 24 new exercises bring the accepted total from **2,289 to 2,313 of 50,000**. The remaining exercise gap is 47,687. The live report also counts 271 of 300 calendar and institution pages and 10,412 accepted public pages excluding news. The worksheet API reports 1,216 of 2,548 eligible difficulty cells at the minimum. Worksheet publication and print acceptance remain with the worksheet track. [Live coverage](https://kitaalef.com/api/learning/worksheet-coverage)

[Detailed release receipts](../content/completion/place-value-live.json)
