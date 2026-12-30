# Grade 9 holiday calendars in Hebrew · December 30, 2026

[Grade 9 collection](https://kitaalef.com/worksheets/grades/9/holidays) · [Verification record](../content/completion/worksheet-bde1b145-live.json) · [Counts and curriculum review](../content/completion/worksheet-eligible-status.json)

The Grade 9 holiday collection went from three to ten Hebrew worksheets at each of four difficulties. The multilingual public filters returned 18 different URLs for each level and 18 for the combined view. The full set of URL matches agreed with the live API and each level link selected the corresponding task. The unfiltered collection is indexable. Filter and search pages use noindex and point to the catalog.

## Choosing an activity

Start with the [original text in Sefaria](https://www.sefaria.org/Mishnah_Rosh_Hashanah.1.3-2.4?lang=he). Mishnah Rosh Hashanah 1:3–4 gives two lists with different purposes. Sections 2:2–4 describe the change from beacon signals to messengers and the order of stations. Grade 9 pupils can compare evidence, test a proposed explanation and find where a calendar calculation went wrong. The timings, villages and classroom records are fictional.

- [למה יצאו שליחים באלול וגם בתשרי?](https://kitaalef.com/worksheets/festival-dispatch-g9)
- [שישה חודשים או שבעה? התנאי של חודש אייר](https://kitaalef.com/worksheets/festival-seventh-g9)
- [שליחים ועדים – שתי רשימות במשנה](https://kitaalef.com/worksheets/festival-two-lists-g9)
- [משואות בדרך לבבל – משחזרים את מסלול ההודעה](https://kitaalef.com/worksheets/festival-relay-g9)
- [מתי אפשר להפסיק לסמן? קריאה ביומן המשואות](https://kitaalef.com/worksheets/festival-acknowledge-g9)
- [ממשואות לשליחים – מה הסיבה לשינוי לפי המשנה?](https://kitaalef.com/worksheets/festival-change-g9)
- [איך טעות בראש החודש מזיזה את מועד החג?](https://kitaalef.com/worksheets/festival-offset-g9)
- [איך ידעו מתי חל החג? שליחים ומשואות במשנה](https://kitaalef.com/learn/festival-month-messengers)
- [דפי עבודה בנושא חגים ומועדים לכיתה ט׳ להדפסה](https://kitaalef.com/worksheets/grades/9/holidays)
- [דפי עבודה לכיתה ט׳ להדפסה](https://kitaalef.com/worksheets/grades/9)

For the 28 solutions the checks separated the six dispatch months from the conditional addition of Iyar and the two months shared with the witness list. They followed each route endpoint to the next, recomputed the three and four minute intervals, distinguished a reported disruption from a hypothesis about reliability, and counted fourteen transitions to day fifteen. The existing Tu Bishvat papers cover another question about the beginning of the year for trees.

## Release and print evidence

Both tips began at `dc147312`, five evidence files past the live `07ba15e9`. The regular merge of [#795](https://github.com/oraskdev/eshkol/pull/795) reached both branches. Render served `bde1b14500ebd2b4ce2b46d2736438474cfe2b49` in `dep-dcq63d8u01pc73dsm2sg` at 2026-12-30T01:57:32.095587Z. Conflicting [#724](https://github.com/oraskdev/eshkol/pull/724) stayed separate. Its ten pending paths were absent from production. The Grade 6 road safety checks returned ten different worksheets in each of five views.

- The Next.js production build, typecheck, 2,236 tests across 213 files and [desktop, mobile and installed PWA workflow](https://github.com/oraskdev/eshkol/actions/runs/52654041584) passed. Local discovery passed after the isolated database received the same magazine catalog as CI.
- All 6,593 static PDFs and 13,186 pages passed the page count and footer checks. First-page WebP images decoded to the matching public worksheet URL. The seven production previews matched the build exactly. All fourteen new pages were visually reviewed. The extracted instructions, tasks, answers and explanations matched. No physical print was tested.
- On an isolated production build, guests got 401, a different account got 403 and the owner got 200 for the signed PDFs. The production site denied all sixteen anonymous action and file requests. No authenticated production account was used.
- The ten changed pages fit 320, 390, 430, 768 and 1440 pixels. Checks included automated main-content accessibility scans at both extremes, contrast, keyboard navigation, preview recovery, focus return, the save gate and an installed Chromium app. The lesson and new sheets linked to each other and the source. All seven catalog searches found the intended sheet.
- All 15 child sitemaps, including the rolling news map, contained 13,188 distinct public URLs. No restricted routes matched. All ten pages returned 200 with matching canonicals, indexable directives, descriptive metadata and December 30 UTC lastmod. Homepage and catalog counts agreed on 2,125 lessons, 7,095 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games.

## Coverage and outstanding work

Under `age-matched-source-v1`, 7,083 of 7,095 distinct worksheet URLs contribute. All 2,520 eligible difficulty groups and 630 unique all-level unions reached ten. 1,088 difficulty groups and 125 unions are exactly at ten. All minimum unions were also checked against public HTML. Using only static sheets with distinct normalized prompts, complete solutions and a lesson for the same grade still met the minimum everywhere, excluding generic preschool labels. This is a structural check across the library. The new answer review covered the seven new sheets.

Keep the 2,141 unsupported combinations in `curriculumReviewByBand` until age-specific evidence supports promotion.

### Hebrew instruction gaps

The separate Hebrew-only check leaves 101 groups across 26 subject and age pairs below ten. Requiring a lesson for the same grade as well leaves 105 across 27 pairs. The first check has a combined shortfall of 330 level placements. A single paper can cover several levels, so this sum does not measure missing URLs.

| Grade | Subject | בסיס | ביניים | יישום | העמקה |
| --- | --- | ---: | ---: | ---: | ---: |
| א | מדידה וזמן | 9 | 9 | 9 | 9 |
| ג | גאומטריה | 6 | 6 | 6 | 6 |
| ד | מדע וחלל | 8 | 8 | 10+ | 8 |
| ד | מיומנויות למידה | 8 | 8 | 8 | 8 |
| ד | סטטיסטיקה | 7 | 7 | 7 | 7 |
| ה | אזרחות | 8 | 8 | 8 | 8 |
| ה | מדע וחלל | 8 | 8 | 10+ | 8 |
| ה | מיומנויות למידה | 8 | 8 | 8 | 8 |
| ה | סטטיסטיקה | 7 | 7 | 7 | 7 |
| ו | אזרחות | 8 | 8 | 8 | 8 |
| ו | מדע וחלל | 8 | 8 | 10+ | 8 |
| ו | מיומנויות למידה | 8 | 8 | 8 | 8 |
| ו | סטטיסטיקה | 7 | 7 | 7 | 7 |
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

On December 30 at 02:33 UTC the release crawler verified 13,188 canonicals for this commit. IndexNow reported nine submissions without naming URLs. There were nine new URLs and one updated grade page. Individual submission status remains unknown. Search Console last recorded nine sitemap submissions on December 29 at 11:45 UTC. On December 30 at 01:59 UTC the inspection workflow logged 150 inspections and 7,248 indexed URLs in the previous inventory of 13,179. It supplied no individual results for this batch. GA4 reported its API disabled. Traffic remains unverified.

Carry 2,499 active URLs and 253 additional paths forward under the existing inspection limits. These include all ten changed paths. A public sitemap entry or submission alone gives no individual Google or Bing indexing verdict.
