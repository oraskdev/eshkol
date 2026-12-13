# Geometry, ratios and source checks for held news

[Handoff PR](https://github.com/oraskdev/eshkol/pull/504) · [Continuous integration](https://github.com/oraskdev/eshkol/actions/runs/49175152192/job/151274822183)

## Release status

At 2026-12-13T23:03:38.764Z production served `63c26ee93e4a2a3fd12abeda298bddc5e61b3f3c`. The three lessons returned 200 with their own canonical links and a single entry each in the learning sitemap. None had the new hints. The latest failed Render deployment was `dep-dcfbmq0u01pc73b65se0`. Included build minutes were exhausted. No pending work is credited to the live totals.

## Practice for families

Each lesson adds 12 distinct Hebrew problems with a keyboard-operated hint and a worked solution in its protected PDF. The Grade 1 questions and hints include vowel marks. The linked English mathematics curriculum defines the age and skill scope. The exercises are original.

| Grade | Existing lesson | Practice | Curriculum |
|---|---|---|---|
| 1 | [שולחן הצורות של כיתה א׳: מה נשאר כשמסובבים, מחברים או מקפלים?](https://kitaalef.com/learn/grade-one-shapes-on-the-paper-table) | Shape properties, folding and equal parts | [Year 1](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#year-1-programme-of-study) |
| 2 | [רשת אחת, כמה דרכי ספירה? שורות, טורים וחלקים שווים בכיתה ב׳](https://kitaalef.com/learn/grade-two-rectangle-rows-and-shares) | Arrays, rows, columns and equal shares | [Year 2](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#year-2-programme-of-study) |
| 6 | [איזה שלם בחרנו? מעבדת יחס ואחוזים לכיתה ו׳](https://kitaalef.com/learn/ratio-and-reference-whole) | Ratio, scaling and percentage reference quantities | [Year 6](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#year-6-programme-of-study) |

The local production build and type check passed. All 1,365 tests passed. Independent calculations in [the test suite](../tests/primary-practice.test.ts) checked all 36 quantities. Full prompt, answer and explanation digests are in the [review record](../content/completion/primary-practice-answers.json).

At 320, 390, 430, 768 and 1440 pixels each of the three pages passed RTL layout checks. All 180 hint interactions worked from the keyboard. Automated accessibility checks found no violations in the practice regions. This limited check does not certify entire pages.

Each signed candidate PDF had two existing pages, three question pages and three solution pages. We matched the printed text to all 36 questions, answers and explanations, compared the first-page previews and verified watermarks and canonical QR links on all 24 pages. The three live PDF controls still contained two pages each. Guests received 401, a different signed-in account 403 and the authorized account a private response with status 200. No originals or signed links are included here.

## National dashboard

The existing publisher now identifies the first check that prevented source verification on the latest attempt. The national panel groups these results by feed, article, publication time, address, headline, scope or available text. These are subsets of the existing hold counts. Each eligible item contributes at most once. Historical holds without a recorded step are labeled separately. Only recognized reasons qualify for the existing single retry after 12 hours. No article contents, source URLs or arbitrary error strings are added to the display.

In the isolated national view, five simulated held items yielded two unverified publication dates, one missing feed item, one legacy hold and one unrelated reason excluded from the verification breakdown. The test confirmed that arbitrary detail stayed hidden. The news section passed layout and automated accessibility checks at all five widths.

The isolated build returned growth page and export status pairs of 307/307 for guests, 404/403 for classroom admins and 200/200 for national admins. The classroom search route returned only a denial message. A local Google fixture exercised missing rank, a page absent in the current window and zero measured clicks. Only national admins saw the report. We also checked the disconnected-provider state and the existing seven-day news display with simulated records. All five live anonymous requests redirected. Live authenticated analytics and provider data require revalidation on release.

## Measured totals and next checks

Production reports 2,238 guides, 2,030 lessons, 1,025 detailed explanations, 2,989 verified exercises, 301 tools and games, 300 calendar and institution pages and 10,512 distinct public pages excluding news. The remaining verified exercise gap is 47,011.

The worksheet automation retains exclusive ownership of batches. Its live catalogue has 5,624 URLs, 1,244 of 2,548 eligible cells and 335 of 637 unions at the minimum. The sitemap index, 14 core maps and language map passed schema checks. Sitemap presence alone cannot establish indexing.

The [public news feed](https://kitaalef.com/rss/news.xml) contained 4 entries, including 1 dated December 13 in Israel. Its latest publication day was 2026-12-13. Feed visibility alone does not establish all publication or delivery outcomes.

After the next authorized rollout, confirm the deployed commit, repeat the three lesson and print checks, validate actual Search Console and GA4 reads and check scheduled news, digest and alert receipts. Keep the existing publishing queue, rollback and spending safeguards in place.

[Machine-readable evidence](../content/completion/geometry-news-pending.json)
