# Study skills in grades 10–12 · December 30, 2026

[Live evidence](../content/completion/worksheet-fd4e0cd3-live.json) · [Counts and curriculum review](../content/completion/worksheet-eligible-status.json) · [PR #807](https://github.com/oraskdev/eshkol/pull/807)

Each grade now has ten distinct Hebrew study skills worksheets at each difficulty, up from four. Six new shared worksheets close twelve Hebrew coverage gaps. They add six URLs to the library. The official multilingual minimum was already met before this release.

## What students practice

A learner expects to answer eight concept questions and four inference questions correctly. The actual scores are five and seven. The totals agree, but the learner needs a different study plan for each topic. Students calculate the size of each forecasting error and then check whether their predictions improve after practice.

The other five sheets ask learners to restore a missing step in an explanation, allocate time using error rates, transfer a cost model to a new situation, compare study methods fairly and test a remembered rule with a counterexample. Each sheet has a separate task and explained answer for each difficulty.

The [IES practice guide on organizing study](https://ies.ed.gov/ncee/wwc/PracticeGuide/1) includes grades 10, 11 and 12. It recommends delayed self-assessment, quizzes and deep explanatory questions. The examples, time budgets and scoring rules are fictional. I checked the source twice, reviewed the passages and independently recalculated errors, thresholds, costs and eligibility decisions.

- [האם הביטחון תואם את הביצוע במבחן עצמי?](https://kitaalef.com/worksheets/study-confidence-g1012)
- [איך בודקים הסבר לפי מחוון?](https://kitaalef.com/worksheets/study-explanation-g1012)
- [איך מחלקים זמן חזרה לפי טעויות?](https://kitaalef.com/worksheets/study-priority-g1012)
- [האם אפשר לפתור בלי הדוגמה?](https://kitaalef.com/worksheets/study-transfer-g1012)
- [איזה ניסוי למידה מאפשר השוואה הוגנת?](https://kitaalef.com/worksheets/study-comparison-g1012)
- [איך בוחנים כלל בעזרת דוגמה נגדית?](https://kitaalef.com/worksheets/study-counterexample-g1012)
- [איך יודעים על מה לחזור לפני מבחן בתיכון?](https://kitaalef.com/learn/evidence-for-revision)
- [דפי עבודה במיומנויות למידה לכיתה י׳ להדפסה](https://kitaalef.com/worksheets/grades/10/study-skills)
- [דפי עבודה במיומנויות למידה לכיתה י״א להדפסה](https://kitaalef.com/worksheets/grades/11/study-skills)
- [דפי עבודה במיומנויות למידה לכיתה י״ב להדפסה](https://kitaalef.com/worksheets/grades/12/study-skills)
- [דפי עבודה לכיתה י׳ להדפסה](https://kitaalef.com/worksheets/grades/10)
- [דפי עבודה לכיתה י״א להדפסה](https://kitaalef.com/worksheets/grades/11)
- [דפי עבודה לכיתה י״ב להדפסה](https://kitaalef.com/worksheets/grades/12)

## Live coverage

The production release was `fd4e0cd385241d197e91c46c14b9365536f4774a` on Render `dep-dcqlt3mk1f9s73955jkg`, live at 2026-12-30T19:56:10.610291Z. The public API still served the earlier release at 19:56:37 UTC. It matched the deployment at 19:57:42 UTC, when the successful public checks began. The previous live release was `7df21a4ee4e3439ebc637e11fca5b94f2b44998c`. Both branches contained evidence updates before the regular merge. Conflicting road safety PR #724 stayed separate. All 7,111 previous worksheet records were unchanged.

The [coverage API](https://kitaalef.com/api/learning/worksheet-coverage) and [worksheet sitemap](https://kitaalef.com/sitemaps/worksheets.xml) agreed on 7,117 standalone worksheet URLs. Under age-matched-source-v1, 7,105 different URLs contribute to eligible pairs. Each count uses distinct worksheet paths. A sheet can cover several grades or levels.

| Measure | Passing | Exactly ten | Below ten |
| --- | ---: | ---: | ---: |
| Eligible pairs by named difficulty | 2,520 | 1,076 | 0 |
| Union of all four levels per pair | 630 | 122 | 0 |

I rebuilt the sets from published rows and checked that each union matched its all-level set. The minimum also held after limiting the count to static printables with distinct normalized tasks, complete answer records and a lesson matching the exact grade. This excludes generic preschool labels. I verified all 122 public result sets at the ten-URL minimum and checked 80 more filters across the 16 pairs flagged by the stricter Hebrew review. The 2,141 unverified subject and cohort pairs stay outside the target in `curriculumReviewByBand`.

| Study skills | בסיס | ביניים | יישום | העמקה | All levels | Hebrew at each level |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Grade 10 | 16 | 16 | 16 | 16 | 16 | 10 |
| Grade 11 | 16 | 16 | 16 | 16 | 16 | 10 |
| Grade 12 | 16 | 16 | 16 | 16 | 16 | 10 |

## Remaining Hebrew gaps

The separate Hebrew check counts one canonical per distinct task at each level. The number below ten fell from 69 across 18 pairs to 57 across 15 pairs, with 154 missing placements. One new worksheet can serve more than one placement. Requiring the linked lesson to cover the grade as well gives 61 cells in 16 pairs. These language checks do not change official eligibility. The largest Hebrew-instruction shortfalls are in Arabic for ages 5–6 and grades 10–12. Prioritize the preschool group for age-specific review.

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

- The Next production build and [browser workflow](https://github.com/oraskdev/eshkol/actions/runs/52822289492) passed. The initial build caught a narrow numeric type in the time allocation test. The corrected build used a local cache override for limited disk space. Production configuration was unchanged. The local suite passed all 2,288 tests in 224 files.
- Rendered 6,615 static originals locally. Checked page counts, branding, QR destinations on 13,230 pages and preview QR destinations. Checked the text of the six new originals against all 24 tasks and solutions, inspected both pages of each and matched all six watermarked first-page previews byte for byte with production.
- On the isolated production build all six signed downloads returned 200 for the owner, 403 for a different account and 401 for guests. All fourteen live guest checks returned 401. No signed-in production account or physical printer was used.
- Tested the thirteen paths at 320, 390, 430, 768 and 1440 px in Chromium, with automated accessibility checks at the two extremes, keyboard checks and desktop PWA installation. Mobile sizes used emulation.
- Verified the 15 study skills filters, six title searches, grade links, worksheet and lesson metadata, December 30 modification dates and indexable self-canonicals. Filter and search pages carry noindex and point to the catalog. Checked all 14 regular sitemap children and the News child. Homepage totals matched the catalogs with 7,117 worksheets, 2,130 lessons, 2,260 magazine entries, 400 coloring pages and 60 games.

## Search provider receipts

- On December 30 at 20:33 UTC the release job verified 13,226 canonical URLs. Bing IndexNow returned HTTP 200 for a submission of 13 URLs. The receipt names all six grade collection revisions. The log gives a batch count for the other seven.
- The December 30 Search Console job reported nine sitemap submissions at 12:30 UTC. The latest completed URL Inspection batch at 02:54 UTC checked 150 URLs and reported 7,249 indexed across the then-current inventory of 13,188. Both jobs preceded this release. No new per-page Google verdicts or comparable traffic measurements were available. Keep these URLs in the regular quota-limited workflow.

All thirteen changed paths are included in 2,548 active paths awaiting individual inspection evidence. Carry those and 253 other unresolved paths forward within existing limits. Sitemap membership and submission receipts establish no individual indexing or traffic result.
