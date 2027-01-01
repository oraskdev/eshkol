# Worksheet coverage on January 1, 2027

Production served [794d7460](https://github.com/oraskdev/eshkol/commit/794d746069bdccb90d226c38ec9a32d0f5df90aa) from 04:05:23 UTC. Checked through 2027-01-01T04:46:14 UTC. [PR #837](https://github.com/oraskdev/eshkol/pull/837) merged normally into both the Render branch and kitaalef-v2-handoff. Render deployment `dep-dcri5kek1f9s73b86khg` matched the [public progress endpoint](https://kitaalef.com/api/editorial/progress).

[Eligible cells and curriculum assessment](../content/completion/worksheet-eligible-status.json) · [Verification records, print hashes and inspection follow-up](../content/completion/worksheet-sounds-jan01-live.json) · [Browser workflow](https://github.com/oraskdev/eshkol/actions/runs/53082883979)

## Coverage

The [coverage API](https://kitaalef.com/api/learning/worksheet-coverage) and [worksheet sitemap](https://kitaalef.com/sitemaps/worksheets.xml) agree on 7,136 standalone URLs. The API's age-matched-source-v1 policy supplies 630 eligible age and subject pairs in 17 bands. Each has four named levels. The threshold was already met before this release. The additions filled gaps in Hebrew instruction and lesson age matching.

| Check | Passed | Exactly ten | Below ten |
| --- | ---: | ---: | ---: |
| Eligible difficulty groups | 2,520 | 1,031 | 0 |
| Unique all-level URL unions | 630 | 113 | 0 |
| Hebrew tasks with matching lesson ages | 2,520 | 1,282 | 0 |
| Unions of the selected Hebrew worksheets | 630 | 243 | 0 |

For each pair we compared the set of URLs across all four levels with the direct all-level selection. The live filtered catalog reproduced all 630 sets across 935 HTML pages. We checked four level links and the unfiltered level selection separately for both changed cohorts. Filter URLs were noindex and pointed to the main catalog. The strict check selected one canonical per distinct normalized prompt sequence at each level, required nonempty answers and reasoning, and excluded generic preschool ages. Hebrew refers to the instruction language in the worksheet record. Some titles quote Arabic.

The static catalog contains 6,634 worksheets and 26,025 task records. We rendered all 13,268 pages on the release candidate, checked branding and decoded the footer QR on every page and all 6,634 distinct first-page WebPs. The strict threshold passes using that static set alone. The other 502 catalog URLs did not need to supply any of its minimums. We reconciled 1,845 static lesson ages and 290 production-only lesson records against public pages. These checks measure coverage, print structure and distinct prompts. They do not independently grade every historical answer.

## Seven additions

| Cohort | Live worksheets per level before and after | Hebrew with matching lesson before and after |
| --- | --- | --- |
| Arabic, ages 5–6 | 10 → 16 | 4 → 10 |
| Measurement and time, Grade 3 | 19 → 20 | 9 → 10 |

- [שביל צעדים בערבית לגן חובה](https://kitaalef.com/worksheets/arabic-rhythm-path)
- [בובות משלימות מילים בערבית לפי ההברה החסרה](https://kitaalef.com/worksheets/arabic-syllable-puppets)
- [מנצחים על תזמורת הברות בערבית בגן](https://kitaalef.com/worksheets/arabic-beat-conductor)
- [פעמון החרוזים בערבית לגן חובה](https://kitaalef.com/worksheets/arabic-rhyme-doorbell)
- [בשוק בערבית מוצאים חרוז גם מחוץ לדוכן](https://kitaalef.com/worksheets/arabic-rhyme-market)
- [גשר בין מילים בערבית לפי צליל הסיום](https://kitaalef.com/worksheets/arabic-rhyme-bridge)
- [כמה דקות נשארו להקלטה? חישוב זמנים באולפן לכיתה ג׳](https://kitaalef.com/worksheets/grade-three-sound-studio)

Adults read the Arabic words at pause. Children answer through movement, pointing and oral play. The first three activities cover syllable timing, missing pieces and movement sequences. The other three separate rhyme from initial sounds, meaning and the last consonant alone. Answer checks covered the vowel nuclei, the last vowel and following sounds, and the effect of changing the game rule. The recording assignment uses a minute line. Checks gave 12 minutes, an end time of 08:39, a latest setup at 08:42 and a latest three-take start at 08:30 with two resets.

[ACARA curriculum workbook](https://www.australiancurriculum.edu.au/content/dam/en/curriculum/ac-version-9/downloads/curriculum-workbook.xlsx), checked January 1. Foundation Arabic AC9LAF01 E5 and E6 support imitation, rhyme and clapping. Year 3 Mathematics AC9M3M03 and AC9M3M04 cover comparing durations and reading minutes. The activities and examples are original. These standards provide age evidence without changing the local eligibility list. The new citations apply only to the seven worksheets.

## Publication and access

The opening check reconciled all 99 pending paths with release 6d7158b1. After deployment, discovery passed for those paths and all 13 changes. All 13 returned direct, indexable self-canonicals with revision 2027-01-01T03:25:40.928Z. Title search, stage anchors, structured learning metadata, grade collections, sources and reciprocal lesson links passed. Homepage and catalog totals agreed on 2,135 lessons, 7,136 worksheets, 2,260 magazine guides, 400 coloring pages and 60 games.

The sitemap index returned 14 regular children and the rolling news file. There were 13,341 distinct regular URLs, with seven additions and no losses. The worksheet file contains 7,312 URLs including collection pages. Each standalone worksheet has a lastmod. Another 398 URLs across the site lack that optional field, including 77 worksheet collection or directory entries. The evidence lists them for review. No date was assigned without an edit. No restricted route matched the sitemap check.

All 2,439 tests across 249 files, TypeScript and the production build passed. Two tests had simulated acceptance timestamps older than the revised collections. Their dates now follow the page revisions, including a rejection one millisecond before publication. A separate image test timed out during a concurrent run and passed in the final suite. No runtime receipt rules changed.

An isolated build of the merge exercised 15 signed PDF downloads, including the eight prior papers from #816, #829 and #833. It returned 401 for guests, 403 for a different account and 200 with no-store and noindex for the owning account. The 15 live preview files matched the first-page rasters byte for byte. All seven new papers denied anonymous action and file requests in production. We did not sign into a production account.

All 13 live pages fit at 320, 390, 430, 768 and 1,440 pixels. The main-content accessibility scans reported no violations at the two extremes. Contrast checks for 150 flagged elements had a lower bound of 5.46 to 1. On the listening path we also tested keyboard zoom, Escape and focus return, preview retry and the sign-in gate. The installed app opened stage one in standalone mode. The browser used an isolated test profile with the environment's trusted proxy certificates.

## Search follow-up

The release crawler verified 13,341 canonicals at 04:44:59 UTC. At 04:45:02 UTC IndexNow accepted 13 URLs with HTTP 200. The logs identify three grade pages and three lesson revisions. The other seven match the number of new worksheet URLs, with no separate per-worksheet response. This confirms a batch submission. Bing and Google indexing remain unconfirmed for the new pages.

The last Search Console resubmission logged nine sitemaps on December 31 at 13:15:36 UTC. The 24-hour minimum had not elapsed. The regular worker logged 1,200 URL inspections since midnight UTC. The most recent coverage log at 02:54:22 UTC classified 7,320 of 13,334 URLs as indexed on the previous release. No new URL-level inspection result was available. No extra submissions, quota changes or paid calls were made.

The 2,942-path inspection list combines still-public prior follow-ups and changed pages, deduplicated. Four previously held Winnipeg editions stay out of the active list while unavailable. The list is a work queue. It cannot establish indexing or traffic for any one URL.

## Curriculum review

Keep the 2,141 pairs in `curriculumReviewByBand` outside the denominator pending age-matched evidence. Two nesting activities retain the age-review label. [PR #724](https://github.com/oraskdev/eshkol/pull/724) is still conflicting. Its seven road-safety sheets and three lessons are absent from the sitemaps and excluded.

These 13 older worksheets have at least one grade outside the linked lesson range. Six have no overlap. Review the linkage and curriculum fit before expanding any assignment. The stricter counts omit each mismatch at the affected age.

| Worksheet | Worksheet band | Lesson | Lesson band |
| --- | --- | --- | --- |
| [hanukkah-candle-lighting-clock](https://kitaalef.com/worksheets/hanukkah-candle-lighting-clock) | א׳–ג׳ | [clock-hour-half-hour](https://kitaalef.com/learn/clock-hour-half-hour) | א׳–ב׳ |
| [hanukkah-dreidel-probability](https://kitaalef.com/worksheets/hanukkah-dreidel-probability) | ז׳–ט׳ | [dice-events](https://kitaalef.com/learn/dice-events) | ט׳–י״ב |
| [hanukkah-hasmonean-timeline](https://kitaalef.com/worksheets/hanukkah-hasmonean-timeline) | ז׳–ט׳ | [timeline-bce-ce-no-year-zero](https://kitaalef.com/learn/timeline-bce-ce-no-year-zero) | ו׳–ח׳ |
| [hanukkah-sufganiyot-fractions](https://kitaalef.com/worksheets/hanukkah-sufganiyot-fractions) | ד׳–ו׳ | [fraction-units-and-wholes](https://kitaalef.com/learn/fraction-units-and-wholes) | ד |
| [hanukkah-sufganiyot-money](https://kitaalef.com/worksheets/hanukkah-sufganiyot-money) | א׳–ג׳ | [israeli-coins-make-amount](https://kitaalef.com/learn/israeli-coins-make-amount) | ב׳ |
| [hanukkah-total-candles](https://kitaalef.com/worksheets/hanukkah-total-candles) | א׳–ג׳ | [two-digit-strategies](https://kitaalef.com/learn/two-digit-strategies) | ב |
| [hanukkah-words-prefix-letters](https://kitaalef.com/worksheets/hanukkah-words-prefix-letters) | א׳–ג׳ | [hebrew-prefix-letters-moshe-vekalev](https://kitaalef.com/learn/hebrew-prefix-letters-moshe-vekalev) | ג׳ |
| [historical-witness](https://kitaalef.com/worksheets/historical-witness) | ז׳–ט׳ | [source-reading](https://kitaalef.com/learn/source-reading) | י׳–י״ב |
| [hundreds-change](https://kitaalef.com/worksheets/hundreds-change) | ד׳–ו׳ | [weekly-budget](https://kitaalef.com/learn/weekly-budget) | ז׳–ט׳ |
| [nested-loop-trace](https://kitaalef.com/worksheets/nested-loop-trace) | ז׳–ט׳ | [coding-loops](https://kitaalef.com/learn/coding-loops) | ד׳–ו׳ |
| [route-map-units](https://kitaalef.com/worksheets/route-map-units) | ד׳–ו׳ | [map-scale](https://kitaalef.com/learn/map-scale) | ז׳–ט׳ |
| [speed-with-stops](https://kitaalef.com/worksheets/speed-with-stops) | ז׳–ט׳ | [average-speed](https://kitaalef.com/learn/average-speed) | י׳–י״ב |
| [triangle-altitudes](https://kitaalef.com/worksheets/triangle-altitudes) | ד׳–ו׳ | [triangle-area](https://kitaalef.com/learn/triangle-area) | ז׳–ט׳ |
