# Study skills in grades 4–6 · December 31, 2026

[Live evidence](../content/completion/worksheet-d82732e3-live.json) · [Counts and curriculum review](../content/completion/worksheet-eligible-status.json) · [PR #810](https://github.com/oraskdev/eshkol/pull/810)

Each grade now has ten distinct Hebrew study skills worksheets at each difficulty, up from eight. Two new shared worksheets close twelve Hebrew coverage gaps. They add two URLs to the library. The official multilingual minimum was already met before this release.

## What students practice

In the first activity, Tamar answers seven cards correctly on each of two days. How can she have made progress? Pupils sort the cards into three groups. Four answers came without help on the first day and six on the second. Two cards still need practice. Pupils decide which one to try first and explain why.

The second activity uses a fictional classroom library. Pupils rewrite a question that gives away the answer, make a two-part key and adapt it when the return procedure changes. A companion lesson models the method with a paintbrush storage rule. Each grade page includes its own worked example.

The [IES practice guide on organizing study](https://ies.ed.gov/ncee/wwc/PracticeGuide/1) includes grades 4, 5 and 6 and recommends quizzes, delayed judgments of learning and explanatory questions. The numbers and classroom rules were created for this exercise. I checked the grade range and recommendations twice and compared each worked answer with the scenario.

- [איך בודקים מה זוכרים בלי רמז?](https://kitaalef.com/worksheets/study-hints-g46)
- [איך מכינים כרטיסיית חזרה שלא מגלה את התשובה?](https://kitaalef.com/worksheets/study-clues-g46)
- [איך מכינים כרטיסיות חזרה ובודקים מה זוכרים לבד?](https://kitaalef.com/learn/make-revision-cards)
- [דפי עבודה במיומנויות למידה לכיתה ד׳ להדפסה](https://kitaalef.com/worksheets/grades/4/study-skills)
- [דפי עבודה במיומנויות למידה לכיתה ה׳ להדפסה](https://kitaalef.com/worksheets/grades/5/study-skills)
- [דפי עבודה במיומנויות למידה לכיתה ו׳ להדפסה](https://kitaalef.com/worksheets/grades/6/study-skills)
- [דפי עבודה לכיתה ד׳ להדפסה](https://kitaalef.com/worksheets/grades/4)
- [דפי עבודה לכיתה ה׳ להדפסה](https://kitaalef.com/worksheets/grades/5)
- [דפי עבודה לכיתה ו׳ להדפסה](https://kitaalef.com/worksheets/grades/6)

## Live coverage

The production release was `d82732e3cd6487b9303166e003b3473c1d8e5e19` on Render `dep-dcqoh3m1egvs73cjg34g`, live at 2026-12-30T22:55:30.494961Z. Both branches initially contained verification updates beyond `6c1c356de455e7809866085558270e653bf5de48`. The production branch then received the unrelated proxy change [#809](https://github.com/oraskdev/eshkol/pull/809). I included it in the tested worksheet branch and verified the intervening deployment before merging. Conflicting road safety PR #724 stayed separate. All 7,117 previous worksheet records were unchanged.

The [coverage API](https://kitaalef.com/api/learning/worksheet-coverage) and [worksheet sitemap](https://kitaalef.com/sitemaps/worksheets.xml) agreed on 7,119 standalone worksheet URLs. Under age-matched-source-v1, 7,107 different URLs contribute to eligible pairs. Each count uses distinct worksheet paths. A sheet can cover several grades or levels.

| Measure | Passing | Exactly ten | Below ten |
| --- | ---: | ---: | ---: |
| Eligible pairs by named difficulty | 2,520 | 1,064 | 0 |
| Union of all four levels per pair | 630 | 119 | 0 |

I rebuilt the sets from published rows and checked that each union matched its all-level set. The minimum also held after limiting the count to static printables with distinct normalized tasks, complete answer records and a lesson matching the exact grade. This excludes generic preschool labels. I verified all 119 public result sets at the ten-URL minimum and checked 65 more filters across the 13 pairs flagged by the stricter Hebrew review. The 2,141 unverified subject and cohort pairs stay outside the target in `curriculumReviewByBand`.

| Study skills | בסיס | ביניים | יישום | העמקה | All levels | Hebrew at each level |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Grade 4 | 12 | 12 | 12 | 12 | 12 | 10 |
| Grade 5 | 12 | 12 | 12 | 12 | 12 | 10 |
| Grade 6 | 12 | 12 | 12 | 12 | 12 | 10 |

## Remaining Hebrew gaps

The separate Hebrew check counts one canonical per distinct task at each level. The number below ten fell from 57 across 15 pairs to 45 across 12 pairs, with 130 missing placements. One new worksheet can serve more than one placement. Requiring the linked lesson to cover the grade as well gives 49 cells in 13 pairs. These language checks do not change official eligibility. The largest Hebrew-instruction shortfalls are in Arabic for ages 5–6 (four per level) and grades 10–12 (six per level). Grade 3 measurement and time has nine at each level when the lesson must also cover the grade.

| Cohort | Subject | בסיס | ביניים | יישום | העמקה |
| --- | --- | ---: | ---: | ---: | ---: |
| ד | מדע וחלל | 8 | 8 | 10+ | 8 |
| ה | אזרחות | 8 | 8 | 8 | 8 |
| ה | מדע וחלל | 8 | 8 | 10+ | 8 |
| ו | אזרחות | 8 | 8 | 8 | 8 |
| ו | מדע וחלל | 8 | 8 | 10+ | 8 |
| ז | לוח השנה | 8 | 8 | 8 | 8 |
| ח | לוח השנה | 8 | 8 | 8 | 8 |
| ט | לוח השנה | 8 | 8 | 8 | 8 |
| י | ערבית | 6 | 6 | 6 | 6 |
| יא | ערבית | 6 | 6 | 6 | 6 |
| יב | ערבית | 6 | 6 | 6 | 6 |
| גן 5–6 | ערבית | 4 | 4 | 4 | 4 |

### Linked lessons to review

Thirteen worksheets have a linked lesson that misses at least one assigned grade. Six have no overlap. The stricter recount excludes unmatched assignments. Review source evidence before reassigning any of these links.

| Worksheet | Worksheet ages | Lesson | Lesson ages | Grades to review |
| --- | --- | --- | --- | --- |
| [hanukkah-candle-lighting-clock](https://kitaalef.com/worksheets/hanukkah-candle-lighting-clock) | א׳–ג׳ | [clock-hour-half-hour](https://kitaalef.com/learn/clock-hour-half-hour) | א׳–ב׳ | ג |
| [hanukkah-dreidel-probability](https://kitaalef.com/worksheets/hanukkah-dreidel-probability) | ז׳–ט׳ | [dice-events](https://kitaalef.com/learn/dice-events) | ט׳–י״ב | ז, ח |
| [hanukkah-hasmonean-timeline](https://kitaalef.com/worksheets/hanukkah-hasmonean-timeline) | ז׳–ט׳ | [timeline-bce-ce-no-year-zero](https://kitaalef.com/learn/timeline-bce-ce-no-year-zero) | ו׳–ח׳ | ט |
| [hanukkah-sufganiyot-fractions](https://kitaalef.com/worksheets/hanukkah-sufganiyot-fractions) | ד׳–ו׳ | [fraction-units-and-wholes](https://kitaalef.com/learn/fraction-units-and-wholes) | ד | ה, ו |
| [hanukkah-sufganiyot-money](https://kitaalef.com/worksheets/hanukkah-sufganiyot-money) | א׳–ג׳ | [israeli-coins-make-amount](https://kitaalef.com/learn/israeli-coins-make-amount) | ב׳ | א, ג |
| [hanukkah-total-candles](https://kitaalef.com/worksheets/hanukkah-total-candles) | א׳–ג׳ | [two-digit-strategies](https://kitaalef.com/learn/two-digit-strategies) | ב | א, ג |
| [hanukkah-words-prefix-letters](https://kitaalef.com/worksheets/hanukkah-words-prefix-letters) | א׳–ג׳ | [hebrew-prefix-letters-moshe-vekalev](https://kitaalef.com/learn/hebrew-prefix-letters-moshe-vekalev) | ג׳ | א, ב |
| [historical-witness](https://kitaalef.com/worksheets/historical-witness) | ז׳–ט׳ | [source-reading](https://kitaalef.com/learn/source-reading) | י׳–י״ב | ז, ח, ט |
| [hundreds-change](https://kitaalef.com/worksheets/hundreds-change) | ד׳–ו׳ | [weekly-budget](https://kitaalef.com/learn/weekly-budget) | ז׳–ט׳ | ד, ה, ו |
| [nested-loop-trace](https://kitaalef.com/worksheets/nested-loop-trace) | ז׳–ט׳ | [coding-loops](https://kitaalef.com/learn/coding-loops) | ד׳–ו׳ | ז, ח, ט |
| [route-map-units](https://kitaalef.com/worksheets/route-map-units) | ד׳–ו׳ | [map-scale](https://kitaalef.com/learn/map-scale) | ז׳–ט׳ | ד, ה, ו |
| [speed-with-stops](https://kitaalef.com/worksheets/speed-with-stops) | ז׳–ט׳ | [average-speed](https://kitaalef.com/learn/average-speed) | י׳–י״ב | ז, ח, ט |
| [triangle-altitudes](https://kitaalef.com/worksheets/triangle-altitudes) | ד׳–ו׳ | [triangle-area](https://kitaalef.com/learn/triangle-area) | ז׳–ט׳ | ד, ה, ו |

## Validation and limits

- The Next production build and [browser workflow](https://github.com/oraskdev/eshkol/actions/runs/52852399838) passed. The first suite run found an IndexNow fixture using a single timestamp for several revisions. The corrected per-page fixture passed 14 IndexNow tests and the full suite. The local build used a local cache override for limited disk space. Production configuration was unchanged. The local suite passed all 2,296 tests in 226 files.
- Rendered 6,617 static originals locally. Checked page counts, branding, QR destinations on 13,234 pages and preview QR destinations. Checked the text of the two new originals against all eight tasks and solutions, inspected both pages of each and matched both watermarked first-page previews byte for byte with production.
- On the isolated production build both signed downloads returned 200 for the owner, 403 for a different account and 401 for guests. All six live guest checks returned 401. No signed-in production account or physical printer was used.
- Tested the nine paths at 320, 390, 430, 768 and 1440 px in Chromium, with automated accessibility checks at the two extremes, keyboard checks and desktop PWA installation. Mobile sizes used emulation.
- Verified the 15 study skills filters, two title searches, grade links, worksheet and lesson metadata, December 30 UTC modification times and indexable self-canonicals. Filter and search pages carry noindex and point to the catalog. Checked all 14 regular sitemap children and the News child. Homepage totals matched the catalogs with 7,119 worksheets, 2,131 lessons, 2,260 magazine entries, 400 coloring pages and 60 games.

## Search provider receipts

On December 30 UTC the release verifier recorded 13,232 canonical URLs at 23:30:23. At 23:30:26 the existing Bing IndexNow job submitted nine URLs in one batch with HTTP 200. The receipt names the three grade indexes and three study skills pages with the exact revision time. The other three paths have no individual acknowledgment in that log.

Search Console recorded nine sitemap submissions at 12:30:45 UTC. The inspection job at 02:54:36 UTC reported 150 inspections and 7,249 of 13,188 indexed in its aggregate. Both runs preceded deployment. There is no post-release Google verdict for the nine changed pages.

All nine changed paths are included in 2,554 active paths awaiting individual inspection evidence. Carry those and 253 other unresolved paths forward within existing limits. Sitemap membership and submission receipts establish no individual indexing or traffic result.
