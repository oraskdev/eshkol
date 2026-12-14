# Bing traffic coverage and Grade 1–2 practice

[Handoff PR](https://github.com/oraskdev/eshkol/pull/508) · [Continuous integration](https://github.com/oraskdev/eshkol/actions/runs/49188580072/job/151318081023)

## Release status

At 2026-12-14T01:17:06.875Z production served `63c26ee93e4a2a3fd12abeda298bddc5e61b3f3c`. The four lessons returned 200 with their own canonical links and a single entry each in the learning sitemap. None had the new hints. The latest failed Render deployment was `dep-dcfbmq0u01pc73b65se0`. Included build minutes were exhausted. No pending work is credited to the live totals.

## Practice for families

Each lesson adds 12 distinct Hebrew problems with a keyboard-operated hint and a worked solution in its protected PDF. The Grade 1 problems and hints have vowel marks. The tasks follow age-level skills in England’s mathematics curriculum. The Grade 2 lesson uses denominations listed by the Bank of Israel. The local tests also enumerated valid coin combinations for four constrained payment problems. The examples and explanations are original.

| Grade | Existing lesson | Practice | Curriculum |
|---|---|---|---|
| 1 | [2 ועוד 9: מאיזה מספר כדאי להתחיל לספור?](https://kitaalef.com/learn/count-on-from-bigger-addend) | Counting on from the larger addend | [Year 1](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#year-1-programme-of-study) |
| 1 | [הפה הפתוח פונה למספר הגדול: הסימנים גדול מ־ וקטן מ־](https://kitaalef.com/learn/greater-less-signs-crocodile) | Comparing numbers and finding equal groups | [Year 1](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#year-1-programme-of-study) |
| 1 | [היו שבעה תפוחים ואכלו שלושה: סיפורי חיסור של לקיחה](https://kitaalef.com/learn/take-away-subtraction-story) | Takeaway stories and missing quantities | [Year 1](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#year-1-programme-of-study) |
| 2 | [חנות בכיתה: משלמים בדיוק במטבעות של ישראל](https://kitaalef.com/learn/israeli-coins-make-amount) | Paying with Israeli coins and checking change | [Year 2](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#year-2-programme-of-study) and [Bank of Israel](https://www.boi.org.il/roles/coins/) |

The local production build and type check passed. All 1,378 tests passed. Independent calculations in [the test suite](../tests/primary-practice.test.ts) checked all 48 quantities. Full prompt, answer and explanation digests are in the [review record](../content/completion/primary-practice-answers.json).

At 320, 390, 430, 768 and 1440 pixels each of the four pages passed RTL layout checks. All 240 hint interactions worked from the keyboard. Automated accessibility checks found no violations in the practice regions. This limited check does not certify entire pages.

Each signed candidate PDF had two existing pages, three question pages and three solution pages. We matched the printed text to all 48 questions, answers and explanations, compared the first-page previews and verified watermarks and canonical QR links on all 32 pages. The four live PDF controls still contained two pages each. Guests received 401, a different signed-in account 403 and the authorized account a private response with status 200. No originals or signed links are included here.

## National dashboard

The national dashboard now shows Bing click-through rates using the sum of clicks divided by the sum of impressions on dates where both measurements were reported. It counts usable dates, identifies incomplete and conflicting observations, and preserves measured zero clicks. Repeated identical observations are counted once. Zero impressions give no rate. A crawl snapshot before the selected period carries a warning. The panel reuses existing provider reads.

The private test database and offline provider fixture exercised a five-day window. Two dates contributed five clicks from 100 impressions, producing a 5% rate. The other dates had one missing click count, one conflict and one absent date. A duplicate had no effect. The previous crawl observation was labeled. The disconnected state was tested separately. The Bing and GA4 sections passed automated accessibility and layout checks at five widths. These are synthetic tests. Actual Bing access and traffic remain unverified.

The isolated build returned growth page and export status pairs of 307/307 for guests, 404/403 for classroom admins and 200/200 for national admins. The classroom search route returned only a denial message. A local Google fixture exercised missing rank, a page absent in the current window and zero measured clicks. Only national admins saw the report. We also checked the disconnected-provider state and the existing seven-day news display with simulated records. All five live anonymous requests redirected. Live authenticated analytics and provider data require revalidation on release.

## Measured totals and next checks

Production reports 2,238 guides, 2,030 lessons, 1,025 detailed explanations, 2,989 verified exercises, 301 tools and games, 300 calendar and institution pages and 10,512 distinct public pages excluding news. The remaining verified exercise gap is 47,011.

The worksheet automation retains exclusive ownership of batches. Its live catalogue has 5,624 URLs, 1,244 of 2,548 eligible cells and 335 of 637 unions at the minimum. The sitemap index, 14 core maps and language map passed schema checks. Sitemap presence alone cannot establish indexing.

The [public news feed](https://kitaalef.com/rss/news.xml) contained 4 entries, including 1 dated December 13 in Israel. Its latest publication day was 2026-12-13. Feed visibility alone does not establish all publication or delivery outcomes.

After the next authorized rollout, confirm the deployed commit, repeat the four lesson and print checks, validate actual Bing, Search Console and GA4 reads and check scheduled news, digest and alert receipts. Keep the existing publishing queue, rollback and spending safeguards in place.

[Machine-readable evidence](../content/completion/bing-primary-pending.json)
