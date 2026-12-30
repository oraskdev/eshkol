# Grouped bar charts for grades 4–6 · December 30, 2026

[Live verification](../content/completion/worksheet-526d52dd-live.json) · [Coverage and curriculum review](../content/completion/worksheet-eligible-status.json)

Each grade now has eleven Hebrew statistics worksheets per difficulty, up from seven. The four shared worksheets count once each in the inventory. For each grade, all four level filters returned the same fifteen distinct worksheets as the all-level filter, including four Arabic-language worksheets. The new material gives each grade a different worked starter alongside the shared resources.

## Using the worksheets

Start with the library to read values from a common scale. Reconstruct a missing bar in the orchard and test whether a classification error changes the sum. At the school gates, compare what daily totals reveal about traffic with what they can establish about individual riders. For a challenge, reconcile two different ticket sales scales. The [Statistics Canada guide](https://www150.statcan.gc.ca/n1/edu/power-pouvoir/ch9/bargraph-diagrammeabarres/5214818-eng.htm) explains grouped bars. The examples and datasets are original.

- [השאלות בספרייה בשתי הפסקות](https://kitaalef.com/worksheets/paired-library-g456)
- [סלי הפרי והעמודה שנמחקה](https://kitaalef.com/worksheets/paired-orchard-g456)
- [רוכבי אופניים בשני שערים](https://kitaalef.com/worksheets/paired-rides-g456)
- [כרטיסים להצגות בשני קני מידה](https://kitaalef.com/worksheets/paired-stage-g456)
- [איך משווים זוגות של עמודות בדיאגרמה?](https://kitaalef.com/learn/paired-bars-comparison)
- [דפי עבודה בסטטיסטיקה וקריאת דיאגרמות לכיתה ד׳ להדפסה](https://kitaalef.com/worksheets/grades/4/statistics)
- [דפי עבודה בסטטיסטיקה וקריאת דיאגרמות לכיתה ה׳ להדפסה](https://kitaalef.com/worksheets/grades/5/statistics)
- [דפי עבודה בסטטיסטיקה וקריאת דיאגרמות לכיתה ו׳ להדפסה](https://kitaalef.com/worksheets/grades/6/statistics)
- [דפי עבודה לכיתה ד׳ להדפסה](https://kitaalef.com/worksheets/grades/4)
- [דפי עבודה לכיתה ה׳ להדפסה](https://kitaalef.com/worksheets/grades/5)
- [דפי עבודה לכיתה ו׳ להדפסה](https://kitaalef.com/worksheets/grades/6)

## Verification

Both branches started at `fb8e8787`, five evidence files ahead of production `393c8d88`. [PR #801](https://github.com/oraskdev/eshkol/pull/801) reached production as `526d52dda4343639df832a76f66e28c22144996d` at 2026-12-30T10:53:30.292696Z. The production build, typecheck and [browser and PWA workflow](https://github.com/oraskdev/eshkol/actions/runs/52729131751) passed. After a timeout during concurrent rendering and a second timeout on a separate run with the default five-second limit, both image tests and all 2,268 tests across 219 files passed with the original suite settings while the print audit was paused.

- Independently checked sixteen answers, one lesson question and three grade examples. The four originals each have two pages with complete task and solution text, watermarks and QR links to their own page. All four live previews matched the build. Reviewed grayscale renders. Physical print remains untested.
- Checked 6,605 static worksheets and 13,210 pages for page count, branded previews and QR links. The full-library check does not independently establish the accuracy of every existing answer.
- On the isolated production build the protected downloads returned 401 to guests, 403 to a different account and 200 to the owner. All ten live anonymous requests for an action or original returned 401. Signed production originals require an authorized account.
- Checked eleven pages from 320 to 1440 px, keyboard controls, preview retry, layout, automated accessibility and installed Chromium PWA behavior. No physical devices were used.
- All 15 sitemap children contained 13,208 distinct public URLs. No private paths matched. All eleven changes returned 200 with self-canonicals, indexable metadata and December 30 revisions. Filtered URLs stayed noindex with the directory canonical. Search located all four titles.
- The five visible homepage counts matched 7,107 worksheets, 2,128 lessons, 2,260 magazine entries, 400 coloring pages and 60 games.

## Coverage and outstanding work

Under `age-matched-source-v1`, 7,095 of 7,107 distinct worksheet URLs contribute. All 2,520 eligible difficulty groups and 630 unique all-level unions reached ten. 1,088 difficulty groups and 125 unions are exactly at ten. All minimum unions were also checked against public HTML. Using only static sheets with distinct normalized prompts, complete solutions and a lesson for the same grade still met the minimum everywhere, excluding generic preschool labels. This is a structural check across the library. The new answer review covered the four new sheets.

Keep the 2,141 unsupported combinations in `curriculumReviewByBand` until age-specific evidence supports promotion.

### Hebrew instruction gaps

The separate Hebrew-only check leaves 81 groups across 21 subject and age pairs below ten. Requiring a lesson for the same grade as well leaves 85 across 22 pairs. The first check has a combined shortfall of 274 level placements. A single paper can cover several levels, so this sum does not measure missing URLs.

| Grade | Subject | בסיס | ביניים | יישום | העמקה |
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
| ז | מיומנויות למידה | 6 | 6 | 6 | 6 |
| ח | לוח השנה | 8 | 8 | 8 | 8 |
| ח | מיומנויות למידה | 6 | 6 | 6 | 6 |
| ט | לוח השנה | 8 | 8 | 8 | 8 |
| ט | מיומנויות למידה | 6 | 6 | 6 | 6 |
| י | מיומנויות למידה | 4 | 4 | 4 | 4 |
| י | ערבית | 6 | 6 | 6 | 6 |
| יא | מיומנויות למידה | 4 | 4 | 4 | 4 |
| יא | ערבית | 6 | 6 | 6 | 6 |
| יב | מיומנויות למידה | 4 | 4 | 4 | 4 |
| יב | ערבית | 6 | 6 | 6 | 6 |
| גן 5–6 | ערבית | 4 | 4 | 4 | 4 |

### Worksheet and lesson age differences

Recheck these links before expanding their age assignments. Six pairs of ranges do not overlap. No unsupported assignment was promoted.

| Worksheet | Band | Lesson | Band | Review grades |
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

## Search receipts

The December 30 release crawler verified 13,208 distinct canonical URLs at 11:30:06 UTC. The existing IndexNow job logged a successful eight-URL batch at 11:30:09 UTC. Eight new URLs entered the sitemap. The receipt is aggregate and gives no individual Bing indexing verdict. The December 30 rollout of grade revision tracking covered five earlier collections. No separate acknowledgment was observed for the revised grade 4, 5 and 6 parent pages. Keep these three and the eight new paths in the inspection queue.

The latest Search Console sitemap receipt available at this check was December 29 at 11:45:36 UTC for nine submissions. At 02:54:36 UTC on December 30, before deployment, the inspection job checked 150 URLs and reported 7,249 of 13,188 indexed in aggregate. No new or revised page has an individual Google indexing verdict from this run. GA4 reported its API disabled at 10:55:45 UTC. No manual resubmission, additional worker or change to spending limits was made.

Carry 2,525 active URLs and 253 additional paths forward under the existing inspection limits. These include all eleven changed paths. A public sitemap entry or submission alone gives no individual Google or Bing indexing verdict.
