# Primary arithmetic and Search Console report quality

[Handoff PR](https://github.com/oraskdev/eshkol/pull/502) · [Continuous integration](https://github.com/oraskdev/eshkol/actions/runs/49169145818/job/151255608289)

## Release status

At 2026-12-13T22:12:33.652Z production served `63c26ee93e4a2a3fd12abeda298bddc5e61b3f3c`. The four lessons returned 200 with their own canonical links and a single entry each in the learning sitemap. None had the new hints. The latest failed Render deployment was `dep-dcfbmq0u01pc73b65se0`. Included build minutes were exhausted. No pending work is credited to the live totals.

## Practice for families

Each lesson adds 12 distinct Hebrew problems with a keyboard-operated hint and a worked solution in its protected PDF. The Grade 1 questions and hints include vowel marks. The linked English mathematics curriculum defines the age and skill scope. The exercises are original.

| Grade | Existing lesson | Practice | Curriculum |
|---|---|---|---|
| 1 | [איך קוראים תרגיל חשבון בכיתה א׳](https://kitaalef.com/learn/first-number-notebook) | Addition and subtraction to 20 | [Year 1](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#year-1-programme-of-study) |
| 2 | [חיבור וחיסור עד 100 בכיתה ב׳](https://kitaalef.com/learn/two-digit-strategies) | Two-digit strategies and missing quantities | [Year 2](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#year-2-programme-of-study) |
| 3 | [כפל וחילוק בכיתה ג׳: מה בעצם סופרים?](https://kitaalef.com/learn/groups-and-products) | Equal groups, sharing and remainders | [Year 3](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#year-3-programme-of-study) |
| 4 | [מהו השלם? סדנת שברים לכיתה ד׳](https://kitaalef.com/learn/fraction-units-and-wholes) | Fractions of quantities and changing wholes | [Year 4](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#year-4-programme-of-study) |

The local production build and type check passed. All 1,359 tests passed. Independent calculations in [the test suite](../tests/primary-practice.test.ts) checked all 48 quantities. Full prompt, answer and explanation digests are in the [review record](../content/completion/primary-practice-answers.json).

At 320, 390, 430, 768 and 1440 pixels each of the four pages passed RTL layout checks. All 240 hint interactions worked from the keyboard. Automated accessibility checks found no violations in the practice regions. This limited check does not certify entire pages.

Each signed candidate PDF had two existing pages, three question pages and three solution pages. We matched the printed text to all 48 questions, answers and explanations, compared the first-page previews and verified watermarks and canonical QR links on all 32 pages. The four live PDF controls still contained two pages each. Guests received 401, a different signed-in account 403 and the authorized account a private response with status 200. No originals or signed links are included here.

## National dashboard

Search Console recommendations now exclude absent rank from position-based estimates. Page declines require observations in both periods. The dashboard shows how many public rows qualify for each comparison and identifies missing evidence. The click estimate uses a model. It is separate from measured traffic.

The isolated build returned growth page and export status pairs of 307/307 for guests, 404/403 for classroom admins and 200/200 for national admins. The classroom search route returned only a denial message. A local Google fixture exercised missing rank, a page absent in the current window and zero measured clicks. Only national admins saw the report. We also checked the disconnected-provider state and the existing seven-day news display with simulated records. All five live anonymous requests redirected. Live authenticated analytics and provider data require revalidation on release.

## Measured totals and next checks

Production reports 2,238 guides, 2,030 lessons, 1,025 detailed explanations, 2,989 verified exercises, 301 tools and games, 300 calendar and institution pages and 10,512 distinct public pages excluding news. The remaining verified exercise gap is 47,011.

The worksheet automation retains exclusive ownership of batches. Its live catalogue has 5,624 URLs, 1,244 of 2,548 eligible cells and 335 of 637 unions at the minimum. The sitemap index, 14 core maps and language map passed schema checks. Sitemap presence alone cannot establish indexing.

After the next authorized rollout, confirm the deployed commit, repeat the four lesson and print checks, validate actual Search Console and GA4 reads and check scheduled news, digest and alert receipts. Keep the existing publishing queue, rollback and spending safeguards in place.

[Machine-readable evidence](../content/completion/primary-practice-pending.json)
