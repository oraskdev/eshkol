# KitaAlef production verification · 10 December 2026

Checked 2026-12-10T08:57:48.654433+00:00. Render deployment `dep-dcd6aj97lnhs73ap3a80` served `cbbd6143bcd8bd3a8431265538068164c61135fa`. Four original preschool science printables, four revised papers and one new observation lesson were verified in production.

| Science, ages 3–4 | Filtered public URLs | Age-reviewed distinct printables |
| --- | --- | --- |
| All levels | 16 | 13 |
| בסיס | 10 | 10 |
| ביניים | 10 | 10 |
| יישום | 13 | 10 |
| העמקה | 10 | 10 |

Each named level has ten independently reviewed printables. Their union has thirteen unique URLs. Nine graded worksheets have tasks at all four levels. Four new standalone worksheets each target one level. Children can respond by pointing, showing, touching or speaking.

The public application filter also returns three papers with timed counts or numerical box dimensions. Their age assignments require editorial reassessment. They receive no credit in the reviewed totals.

- https://kitaalef.com/worksheets/practice-measuring-drip-rate-18ac1ce7e7f0
- https://kitaalef.com/worksheets/practice-big-small-nest-59051d6a4e38
- https://kitaalef.com/worksheets/practice-big-small-nest-a7615378ab26

The public worksheet sitemap and coverage API agree on 5,515 standalone worksheet URLs. The worksheet sitemap also lists 102 grade and collection URLs, which are excluded from worksheet totals. Under `age-matched-source-v1`, 1,170 of 2,548 eligible cells reach ten catalogued URLs. 1,378 cells are below ten and 364 are empty. The independent audit verified the exact union of named levels for all 637 eligible subject/cohort pairs. 318 unions contain ten or more URLs. 2,287 unmapped subject/cohort pairs are recorded separately in the matrix. Nationwide individual print and curriculum acceptance remains open.

The root and all 15 child maps were checked. 14 child maps passed schema validation, including the language sitemap and its alternate links. Empty recent-news maps are recorded separately in the XML receipt. The standard URL-set schema requires an entry, but Google explicitly permits a News sitemap to be empty when nothing was published in the past 48 hours. The maps contained 10,861 distinct published URLs at crawl time. Google and Bing indexing remains unconfirmed.

All 48 tasks and solutions in the thirteen reviewed science printables passed the content and rendered-text checks. The first-page WebP images matched the protected originals. Each of the 26 PDF pages had a diagonal watermark and a decodable QR footer pointing to its public worksheet. Anonymous file access returned 401 and a ticket presented by another signed-in test account returned 403.

The public finder and worksheet passed at widths 320, 390, 430, 768 and 1440. Keyboard enlargement, Escape and focus return passed. The installed PWA opened the finder, preview and registration prompt. The automated WCAG checks recorded zero violations on the six tested pages. The local production build and 1,138 regression tests passed.

## Live library

| Category | Reported acceptance | Target |
| --- | --- | --- |
| guides | 2238 | 2000 |
| lessons | 2010 | 2000 |
| worksheets | 5515 | 5000 |
| toolsAndGames | 300 | 300 |
| games | 31 | 30 |
| calendarPages | 238 | 100 |
| institutions | 56 | 40 |
| healthyNewsSources | 102 | 100 |
| publicPagesExcludingNews | 10320 | 9600 |
| reviewedIntents | 824 | 824 |
| reviewedPhrases | 4739 | 4739 |
| workedExercises | 1745 | 50000 |
| detailedExplanations | 1002 | 1000 |
| calendarAndInstitutionPages | 238 | 300 |

Counts are those returned by the production API. The 48 exercise checks for this cohort overlap existing material and are reported separately. Provider spending, impressions and confirmed search indexing are outside this receipt.

## Public pages

- https://kitaalef.com/worksheets/nursery-touch-press-release
- https://kitaalef.com/worksheets/nursery-three-nesting-bowls
- https://kitaalef.com/worksheets/nursery-hidden-sound-test
- https://kitaalef.com/worksheets/nursery-find-source-of-sound
- https://kitaalef.com/learn/nursery-touch-and-colour

## Evidence

[Production verification archive](evidence/KitaAlef-preschool-science-2026-12-10.zip) · [Coverage API](https://kitaalef.com/api/learning/worksheet-coverage) · [Sitemap](https://kitaalef.com/sitemap.xml) · [Curriculum reference](https://www.gov.uk/government/publications/development-matters--2/development-matters)
