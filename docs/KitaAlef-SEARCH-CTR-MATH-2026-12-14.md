# Middle school mathematics and page CTR comparisons

[Handoff PR](https://github.com/oraskdev/eshkol/pull/512) · [Continuous integration](https://github.com/oraskdev/eshkol/actions/runs/49201343391/job/151359402758)

## Release status

At 2026-12-14T03:05:35.085Z production served `63c26ee93e4a2a3fd12abeda298bddc5e61b3f3c`. The four lessons returned 200 with their own canonical links and a single entry each in the learning sitemap. None had the new hints. The latest failed Render deployment was `dep-dcfbmq0u01pc73b65se0`. Included build minutes were exhausted. No pending work is credited to the live totals.

## Practice for families

Each lesson adds 12 distinct Hebrew problems with a keyboard-operated hint and a worked solution in its protected PDF. The skills are mapped to Key Stage 3 of the English mathematics curriculum. The existing Hebrew grade bands are unchanged. For example, students compare cooling rates across unequal intervals, reason from angle sums and calculate how long a job takes after two pumps stop.

Students can mark questions they tried and jump to the first unmarked prompt. This records no grade or account activity. The marks reset on reload and the controls disappear on print. Only prompts and optional hints are passed to the client component. Tests checked that the public responses contained none of the worked explanations.

| Grade | Existing lesson | Practice | Curriculum |
|---|---|---|---|
| 7–9 | [קוראים טבלת קירור במרווחי זמן שונים](https://kitaalef.com/learn/cooling-intervals) | Cooling rates over unequal time intervals | [Key Stage 3](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#key-stage-3) |
| 7–9 | [כמה מעלות יש במצולע? מחלקים אותו למשולשים](https://kitaalef.com/learn/polygon-interior-angle-sum) | Polygon angles and triangulation | [Key Stage 3](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#key-stage-3) |
| 7–9 | [משוואה עם סוגריים: פותחים, מכנסים ורק אז מעבירים אגפים](https://kitaalef.com/learn/linear-equation-with-brackets) | Linear equations with brackets | [Key Stage 3](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#key-stage-3) |
| 7–9 | [יותר משאבות, פחות שעות: פותרים בעיות של יחס הפוך](https://kitaalef.com/learn/inverse-proportion-pumps-hours) | Inverse proportion and work rates | [Key Stage 3](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#key-stage-3) |

The local production build and type check passed. All 1,394 tests passed. Independent calculations in [the test suite](../tests/middle-practice.test.ts) checked all 48 quantities. Full prompt, answer and explanation digests are in the [review record](../content/completion/middle-practice-answers.json).

At 320, 390, 430, 768 and 1440 pixels each of the four pages passed RTL layout checks. All seven bracket equations stayed on one line at each tested width after a narrow-screen correction. We checked their printed reading order as well. All 240 hint interactions worked from the keyboard. We checked the jump target at every width, then marked all 12, reopened one, tested print visibility and reloaded each lesson. A lesson without hints also showed attempt controls. Automated accessibility checks found no violations in the practice regions. This limited check does not certify entire pages.

Each signed candidate PDF had two existing pages, three question pages and three solution pages. We matched the printed text to all 48 questions, answers and explanations, compared the first-page previews and verified watermarks and canonical QR links on all 32 pages. The four live PDF controls still contained two pages each. Guests received 401, a different signed-in account 403 and the authorized account a private response with status 200. No originals or signed links are included here.

## National dashboard

The new national Search Console section pairs allowlisted pages in the two 28-day reports already requested by the server. It lists up to six pages with more impressions and a lower click-through rate, ordered by the increase in impressions. The total covers every qualifying pair in the returned reports. It excludes missing, invalid and duplicate observations. The figures do not establish a cause or a future click gain.

The offline browser check compared 1 click from 80 impressions with 0 from 100. It displayed a decline of 1.25 percentage points, showed the unavailable position and omitted a page missing in the newer report. The comparison was absent for guests and ordinary admins. Automated accessibility checks on the comparison passed at all five widths. [Unit tests](../tests/gsc-page-ctr.test.ts) also cover pages where clicks rose despite a lower rate.

The existing national dashboard shows Bing click-through rates using the sum of clicks divided by the sum of impressions on dates where both measurements were reported. It counts usable dates, identifies incomplete and conflicting observations, and preserves measured zero clicks. Repeated identical observations are counted once. Zero impressions give no rate. A crawl snapshot before the selected period carries a warning. The panel reuses existing provider reads.

The private test database and offline provider fixture exercised a five-day window. Two dates contributed five clicks from 100 impressions, producing a 5% rate. The other dates had one missing click count, one conflict and one absent date. A duplicate had no effect. The previous crawl observation was labeled. The disconnected state was tested separately. The Bing and GA4 sections passed automated accessibility and layout checks at five widths. These are synthetic tests. Actual Bing access and traffic remain unverified.

The isolated build returned growth page and export status pairs of 307/307 for guests, 404/403 for classroom admins and 200/200 for national admins. The classroom search route returned only a denial message. A local Google fixture exercised missing rank, a page absent in the current window and zero measured clicks. Only national admins saw the report. We also checked the disconnected-provider state and the existing seven-day news display with simulated records. All five live anonymous requests redirected. Live authenticated analytics and provider data require revalidation on release.

## Measured totals and next checks

Production reports 2,238 guides, 2,030 lessons, 1,025 detailed explanations, 2,989 verified exercises, 301 tools and games, 300 calendar and institution pages and 10,512 distinct public pages excluding news. The remaining verified exercise gap is 47,011.

The worksheet automation retains exclusive ownership of batches. Its live catalogue has 5,624 URLs, 1,244 of 2,548 eligible cells and 335 of 637 unions at the minimum. A separate list holds 2,287 band and subject combinations for curriculum review. These pairs are excluded from the eligible totals. The sitemap index, 14 core maps and language map passed schema checks. Sitemap presence alone cannot establish indexing.

The [public news feed](https://kitaalef.com/rss/news.xml) contained 4 entries, including 1 dated December 13 in Israel. Its latest publication day was 2026-12-13. The feed links and standard news sitemap agreed exactly. Each article loaded with its own canonical URL and no HTML noindex directive. The recent news sitemap matched the items from the past 48 hours and their publication times. Over the seven completed Israel dates from 2026-12-07 through 2026-12-13, these public sources show 2 of the target 70 articles. Feed visibility alone cannot establish all publication or delivery outcomes.

After the next authorized rollout, confirm the deployed commit, repeat the four lesson and print checks, validate actual Bing, Search Console and GA4 reads and check scheduled news, digest and alert receipts. Keep the existing publishing queue, rollback and spending safeguards in place.

[Machine-readable evidence](../content/completion/search-ctr-math-pending.json)
