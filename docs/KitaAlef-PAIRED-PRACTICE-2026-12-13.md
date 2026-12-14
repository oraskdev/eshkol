# Daily GA4 view differences and Grade 3–4 practice

[Handoff PR](https://github.com/oraskdev/eshkol/pull/506) · [Continuous integration](https://github.com/oraskdev/eshkol/actions/runs/49181796771/job/151296198751)

## Release status

At 2026-12-14T00:14:15.457Z production served `63c26ee93e4a2a3fd12abeda298bddc5e61b3f3c`. The four lessons returned 200 with their own canonical links and a single entry each in the learning sitemap. None had the new hints. The latest failed Render deployment was `dep-dcfbmq0u01pc73b65se0`. Included build minutes were exhausted. No pending work is credited to the live totals.

## Practice for families

Each lesson adds 12 distinct Hebrew problems with a keyboard-operated hint and a worked solution in its protected PDF. The first three lessons use England’s mathematics curriculum. The fourth applies the US Common Core comparison standards to problems where the size of the whole matters. All questions are original. Links to year-specific sources now handle Hebrew grade names written with a geresh.

| Grade | Existing lesson | Practice | Curriculum |
|---|---|---|---|
| 3 | [חצי של 56: מחלקים לחוד את העשרות ואת האחדות](https://kitaalef.com/learn/halve-tens-and-ones-separately) | Halving two-digit numbers | [Year 3](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#year-3-programme-of-study) |
| 3 | [כמה עשרות יש ב־340? מאה אחת היא גם 10 עשרות](https://kitaalef.com/learn/hundreds-regroup-as-tens) | Regrouping hundreds, tens and units | [Year 3](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#year-3-programme-of-study) |
| 4 | [מכפילים אחד ומחצים את השני: תרגיל קשה הופך לקל](https://kitaalef.com/learn/double-one-halve-other) | Preserving products by doubling and halving | [Year 4](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#year-4-programme-of-study) |
| 4 | [שלושה רבעים או שלוש שמיניות? משווים שברים עם אותו מונה](https://kitaalef.com/learn/same-numerator-compare) | Comparing fractions and checking the reference whole | [3.NF.3d](https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=24) and [4.NF.2](https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=30) |

The local production build and type check passed. All 1,371 tests passed. Independent calculations in [the test suite](../tests/primary-practice.test.ts) checked all 48 quantities. Full prompt, answer and explanation digests are in the [review record](../content/completion/primary-practice-answers.json).

At 320, 390, 430, 768 and 1440 pixels each of the four pages passed RTL layout checks. All 240 hint interactions worked from the keyboard. Automated accessibility checks found no violations in the practice regions. This limited check does not certify entire pages.

Each signed candidate PDF had two existing pages, three question pages and three solution pages. We matched the printed text to all 48 questions, answers and explanations, compared the first-page previews and verified watermarks and canonical QR links on all 32 pages. The four live PDF controls still contained two pages each. Guests received 401, a different signed-in account 403 and the authorized account a private response with status 200. No originals or signed links are included here.

## National dashboard

The national dashboard compares GA4 page views to consented public page views. It shows the number of dates with different view counts and up to three largest differences, ordered by absolute size and then most recent date. The comparison uses only dates that have ended with visible counts in both systems. Suppressed days, unavailable observations and unknown time zones stay outside both the sums and the ranking. No new provider requests or user-level records were introduced.

A synthetic five-day comparison in the isolated build showed equal totals across three eligible dates. Google had ten more views on one date and ten fewer on another. The report exposed both differences, excluded the two dates with suppressed data, and left the matching date off the list. Guests and classroom admins saw no comparison. The section passed automated accessibility and viewport checks at 320, 390, 430, 768 and 1440 pixels. A difference cannot establish a tracking failure. Consent, scope, time zones and processing latency can all affect the result.

The isolated build returned growth page and export status pairs of 307/307 for guests, 404/403 for classroom admins and 200/200 for national admins. The classroom search route returned only a denial message. A local Google fixture exercised missing rank, a page absent in the current window and zero measured clicks. Only national admins saw the report. We also checked the disconnected-provider state and the existing seven-day news display with simulated records. All five live anonymous requests redirected. Live authenticated analytics and provider data require revalidation on release.

## Measured totals and next checks

Production reports 2,238 guides, 2,030 lessons, 1,025 detailed explanations, 2,989 verified exercises, 301 tools and games, 300 calendar and institution pages and 10,512 distinct public pages excluding news. The remaining verified exercise gap is 47,011.

The worksheet automation retains exclusive ownership of batches. Its live catalogue has 5,624 URLs, 1,244 of 2,548 eligible cells and 335 of 637 unions at the minimum. The sitemap index, 14 core maps and language map passed schema checks. Sitemap presence alone cannot establish indexing.

The [public news feed](https://kitaalef.com/rss/news.xml) contained 4 entries, including 1 dated December 13 in Israel. Its latest publication day was 2026-12-13. Feed visibility alone does not establish all publication or delivery outcomes.

After the next authorized rollout, confirm the deployed commit, repeat the four lesson and print checks, validate actual Search Console and GA4 reads and check scheduled news, digest and alert receipts. Keep the existing publishing queue, rollback and spending safeguards in place.

[Machine-readable evidence](../content/completion/paired-practice-pending.json)
