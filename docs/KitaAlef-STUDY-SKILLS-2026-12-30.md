# Study skills in grades 7–9 · December 30, 2026

[Live evidence](../content/completion/worksheet-6f425e9a-live.json) · [Counts and curriculum review](../content/completion/worksheet-eligible-status.json) · [PR #805](https://github.com/oraskdev/eshkol/pull/805)

Each grade now has ten distinct Hebrew study skills worksheets at each difficulty, up from six. Four new shared worksheets close twelve Hebrew coverage gaps. They add four URLs to the library. The official multilingual minimum was already met before this release.

## What students practice

Students choose review dates under changing constraints, turn a short text into questions they can answer from memory, track recurring errors and distinguish independent recall from success with a hint. Start with the worked example on the grade page. Then use the four stages of each sheet to move from identifying facts to explaining a choice.

[IES practice guide on organizing study](https://ies.ed.gov/ncee/wwc/PracticeGuide/1) includes grades 7, 8 and 9. It recommends spacing practice and using quizzes to revisit key content. The invented schedules and point values are classroom exercises. They do not prescribe an ideal interval or a validated assessment scale. A second fetch returned HTTP 200 and the same source digest. Independent checks enumerated the calendar alternatives, compared the cue answers with the passage, traced errors between attempts and recalculated the scores.

- [מתכננים חזרות קצרות לפני מבחן](https://kitaalef.com/worksheets/recall-calendar-g789)
- [הופכים סיכום לכרטיסי שאלות](https://kitaalef.com/worksheets/recall-cues-g789)
- [יומן טעויות אחרי בדיקה עצמית](https://kitaalef.com/worksheets/recall-feedback-g789)
- [מה באמת זכרנו בלי רמז](https://kitaalef.com/worksheets/recall-hints-g789)
- [איך בודקים מה זוכרים בלי להציץ בסיכום?](https://kitaalef.com/learn/recall-and-review)
- [דפי עבודה במיומנויות למידה לכיתה ז׳ להדפסה](https://kitaalef.com/worksheets/grades/7/study-skills)
- [דפי עבודה במיומנויות למידה לכיתה ח׳ להדפסה](https://kitaalef.com/worksheets/grades/8/study-skills)
- [דפי עבודה במיומנויות למידה לכיתה ט׳ להדפסה](https://kitaalef.com/worksheets/grades/9/study-skills)
- [דפי עבודה לכיתה ז׳ להדפסה](https://kitaalef.com/worksheets/grades/7)
- [דפי עבודה לכיתה ח׳ להדפסה](https://kitaalef.com/worksheets/grades/8)
- [דפי עבודה לכיתה ט׳ להדפסה](https://kitaalef.com/worksheets/grades/9)

## Live coverage

The production release was `6f425e9ab424087f269ba46d26f71b48d498da09` on Render `dep-dcqj5bdbedkc73fml840`, live at 2026-12-30T16:49:15.078106Z. The previous live release was `9f44fdd964144c2e6fa7c21750e31575b0c1890b`. Both branches contained evidence updates before the regular merge. Conflicting road safety PR #724 stayed separate. All 7,107 previous worksheet records were unchanged.

The [coverage API](https://kitaalef.com/api/learning/worksheet-coverage) and [worksheet sitemap](https://kitaalef.com/sitemaps/worksheets.xml) agreed on 7,111 standalone worksheet URLs. Under age-matched-source-v1, 7,099 different URLs contribute to eligible pairs. Excluding general preschool labels gives 7,058 contributing URLs. Restricting this to the checked static collection gives 6,558. All three counts pass every cell and union. Each count uses distinct worksheet paths. A sheet can cover several grades or levels.

| Measure | Passing | Exactly ten | Below ten |
| --- | ---: | ---: | ---: |
| Eligible pairs by named difficulty | 2,520 | 1,088 | 0 |
| Union of all four levels per pair | 630 | 125 | 0 |

I rebuilt the sets from published rows and checked that each union matched its all-level set. The minimum also held after limiting the count to static printables with distinct normalized tasks, complete answer records and a lesson matching the exact grade. This excludes generic preschool labels. I checked the all-level public result sets at the ten-URL minimum. The 2,141 unverified subject and cohort pairs stay outside the target in `curriculumReviewByBand`.

| Study skills | בסיס | ביניים | יישום | העמקה | All levels | Hebrew at each level |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Grade 7 | 18 | 18 | 18 | 18 | 18 | 10 |
| Grade 8 | 18 | 18 | 18 | 18 | 18 | 10 |
| Grade 9 | 22 | 22 | 22 | 22 | 22 | 10 |

## Remaining Hebrew gaps

The separate Hebrew check counts one canonical per distinct task at each level. It fell from 81 to 69 cells in 18 pairs, with 226 missing placements. One new worksheet can serve more than one placement. Requiring the linked lesson to cover the grade as well gives 73 cells in 19 pairs. These language checks do not change official eligibility.

| Cohort | Subject | בסיס | ביניים | יישום | העמקה |
| --- | --- | ---: | ---: | ---: | ---: |
| ד | מדע וחלל | 8 | 8 | 10+ | 8 |
| ד | מיומנויות למידה | 8 | 8 | 8 | 8 |
| ה | אזרחות | 8 | 8 | 8 | 8 |
| ה | מדע וחלל | 8 | 8 | 10+ | 8 |
| ה | מיומנויות למידה | 8 | 8 | 8 | 8 |
| ו | אזרחות | 8 | 8 | 8 | 8 |
| ו | מדע וחלל | 8 | 8 | 10+ | 8 |
| ו | מיומנויות למידה | 8 | 8 | 8 | 8 |
| ז | לוח השנה | 8 | 8 | 8 | 8 |
| ח | לוח השנה | 8 | 8 | 8 | 8 |
| ט | לוח השנה | 8 | 8 | 8 | 8 |
| י | מיומנויות למידה | 4 | 4 | 4 | 4 |
| י | ערבית | 6 | 6 | 6 | 6 |
| יא | מיומנויות למידה | 4 | 4 | 4 | 4 |
| יא | ערבית | 6 | 6 | 6 | 6 |
| יב | מיומנויות למידה | 4 | 4 | 4 | 4 |
| יב | ערבית | 6 | 6 | 6 | 6 |
| גן 5–6 | ערבית | 4 | 4 | 4 | 4 |

The lowest Hebrew counts are four per level for study skills in grades 10–12 and Arabic at ages 5–6. Start with senior study skills. Review preschool language needs with an early-years specialist before adapting Arabic activities.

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

- The Next production build and [browser workflow](https://github.com/oraskdev/eshkol/actions/runs/52788966259) passed. An editorial restart case timed out at 120 seconds while the print and build checks ran. Reran the suite with unchanged timeouts. The repeat passed all 2,281 tests in 222 files.
- Rendered 6,609 static originals locally. Checked page counts, branding, QR destinations on 13,218 pages and preview QR destinations. Checked the text of the four new originals against all 16 tasks and solutions, inspected both pages of each and matched all four watermarked first-page previews byte for byte with production.
- On the isolated production build all four signed downloads returned 200 for the owner, 403 for a different account and 401 for guests. All ten live guest checks returned 401. No signed-in production account or physical printer was used.
- Tested the eleven paths at 320, 390, 430, 768 and 1440 px in Chromium, with automated accessibility checks at the two extremes, keyboard checks and desktop PWA installation. Mobile sizes used emulation.
- Verified the 15 study skills filters, four title searches, grade links, worksheet and lesson metadata, December 30 modification dates and indexable self-canonicals. Filter and search pages carry noindex and point to the catalog. Checked all 14 regular sitemap children and the 48-hour News child. Homepage totals matched the catalogs with 7,111 worksheets, 2,129 lessons, 2,260 magazine guides, 400 coloring pages and 60 games.

## Search provider receipts

On December 30 UTC, Search Console reported nine sitemap submissions at 12:30. The last URL Inspection run at 02:54 inspected 150 URLs and reported 7,249 indexed out of 13,188 tracked. Both events predate this deployment.

At 16:58 UTC IndexNow logged an eleven-URL submission. The HTTP 200 receipt names the six grade and subject pages for this release. The log does not itemize the other five URLs. The production crawler verified 13,216 canonical URLs at 17:27 UTC against this release.

All eleven changed paths are included in 2,535 active paths awaiting individual inspection evidence. Carry those and 253 other unresolved paths forward within existing limits. Sitemap membership and submission receipts establish no individual indexing or traffic result.
