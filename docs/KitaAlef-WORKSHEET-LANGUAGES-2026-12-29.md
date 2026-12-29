# Worksheet coverage by age, subject and language · December 29, 2026

At 06:19 UTC, [production](https://kitaalef.com/api/editorial/progress) and Render agreed on `f2252956d9d4381a40c9aab391c0e3c0e44af417`, deployed at 05:24 UTC as `dep-dcpk1o3bc2fs739urqeg`. Both branches began at `d32666c0` with five evidence and documentation files beyond the deployed revision. This review preserves PR 782 and changes records only.

[Evidence and pending URLs](../content/completion/worksheet-f2252956-live.json) · [All eligible counts and curriculum review](../content/completion/worksheet-eligible-status.json) · [Reference print audit and answer checks](KitaAlef-ENGLISH-READING-2026-12-29.md)

## Official result

All **2,496 eligible difficulty cells** and **624 all-level unions** passed the ten-URL threshold. The [coverage API](https://kitaalef.com/api/learning/worksheet-coverage) and [worksheet sitemap](https://kitaalef.com/sitemaps/worksheets.xml) agreed on 7,081 standalone worksheets. The active age-matched-source-v1 lists covered 17 exact ages or bands. We kept all 2,147 other pairs in curriculumReviewByBand. No wildcard contributed a target. All eligible targets passed, so this run added no worksheets.

A second recount excluded undifferentiated preschool assignments. Requiring a static printable, a same-grade topic lesson, distinct normalized prompts and complete answer and explanation records still left at least ten URLs per cell. Every all-level set was checked against the union of its four levels. The receipts include independent strict union hashes. The worksheet API and both worksheet and learning sitemap files matched the previous worksheet release on two reads.

In the official counts, 1,064 cells and 119 unions had exactly ten URLs. The public result links for all 119 unions matched. PR 724 is open and conflicting. Its seven worksheets and three lessons are absent from production and excluded. Grade 6 road safety already has ten unique URLs at each level and ten in the union.

## Which students have fewer options in Hebrew?

The API counts all languages. Restricting the same eligible pairs to Hebrew gives **109 cells below ten across 28 pairs**. Requiring a same-grade linked lesson as well gives **125 cells across 32 pairs**. These are separate editorial checks. Neither changes eligibility. The checks use catalog language, with unmarked entries defaulting to Hebrew. No additional nonstatic URL matched a flagged cell. For all flagged cells, distinct URL counts agreed with the counts based on normalized tasks.

For example, Grade 1 measurement and time has 18 worksheets per level and nine in Hebrew. In Grade 10 English, 13 of 23 have Hebrew instructions, but ten of those point to lessons for Grades 4–6. Of the 13 worksheets whose lesson covers Grade 10, three have Hebrew instructions and ten have Russian instructions. Review the English links before changing the assignments.

For each of the following pairs, all five public filters matched the expected URL sets and stage links. The 160 checks covered 181 distinct static papers. One number applies to all levels. Four numbers follow the order בסיס, ביניים, יישום, העמקה.

| Grade or cohort | Subject | All languages | Hebrew | Hebrew with same-grade lesson |
| --- | --- | ---: | ---: | ---: |
| א | מדידה וזמן | 18 | 9 | 9 |
| א | מדעים | 12 | 3 | 3 |
| ג | גאומטריה | 11 | 6 | 6 |
| ג | מדידה וזמן | 19 | 10 | 9 |
| ד | מדע וחלל | 10 / 10 / 13 / 10 | 8 / 8 / 11 / 8 | 8 / 8 / 11 / 8 |
| ד | מיומנויות למידה | 10 | 8 | 8 |
| ד | סטטיסטיקה | 11 | 7 | 7 |
| ה | אזרחות | 10 | 8 | 8 |
| ה | מדע וחלל | 10 / 10 / 13 / 10 | 8 / 8 / 11 / 8 | 8 / 8 / 11 / 8 |
| ה | מיומנויות למידה | 10 | 8 | 8 |
| ה | סטטיסטיקה | 11 | 7 | 7 |
| ו | אזרחות | 10 | 8 | 8 |
| ו | מדע וחלל | 10 / 10 / 13 / 10 | 8 / 8 / 11 / 8 | 8 / 8 / 11 / 8 |
| ו | מיומנויות למידה | 10 | 8 | 8 |
| ו | סטטיסטיקה | 11 | 7 | 7 |
| ז | לוח השנה | 10 | 8 | 8 |
| ז | מיומנויות למידה | 14 | 6 | 6 |
| ח | לוח השנה | 10 | 8 | 8 |
| ח | מיומנויות למידה | 14 | 6 | 6 |
| ט | חגים ומועדים | 11 | 3 | 3 |
| ט | לוח השנה | 10 | 8 | 8 |
| ט | מיומנויות למידה | 18 | 6 | 6 |
| י | אנגלית | 23 | 13 | 3 |
| י | מיומנויות למידה | 10 | 4 | 4 |
| י | ערבית | 12 | 6 | 6 |
| יא | אנגלית | 23 | 13 | 3 |
| יא | מיומנויות למידה | 10 | 4 | 4 |
| יא | ערבית | 12 | 6 | 6 |
| יב | אנגלית | 23 | 13 | 3 |
| יב | מיומנויות למידה | 10 | 4 | 4 |
| יב | ערבית | 12 | 6 | 6 |
| גן 5–6 | ערבית | 10 | 4 | 4 |

## Source and print checks

- The regenerated catalog matched the 6,579 worksheet records and 2,119 lesson records. Live structured metadata matched the 290 supplementary lesson records. All 273 source lessons displayed the expected age. Seven had no direct worksheet link in the main content. Of the 34 reciprocal links needing age review, 27 have disjoint age ranges and seven overlap partly. Mismatched ages are excluded from the strict count.
- The task and preview manifest recomputed with the previous full print run matches the reference for 25,804 tasks and 13,158 pages. This confirms continuity of the audited records. Individual teaching quality still requires editorial review.
- The current production build regenerated ten English-reading papers. Their watermarked first pages matched production byte for byte. Their 20 signed PDF pages matched the earlier reviewed renders, with all footer codes resolving to their own canonical URLs. The isolated build returned 401 to guests, 403 to a different account and 200 with no-store and noindex to the authorized account. All 22 live guest requests returned 401. Authenticated production downloads and physical printing remain unverified.
- Verified 45 English reading filters, titles, descriptions, canonicals, indexing directives, stage prompts, lesson discovery and lastmod for the 21-page sample. The British Council A2 source had the same normalized headings and paragraph text as the previous check. Across 320, 390, 430, 768 and 1440 px, 105 layout checks passed. The 42 automated main-content checks at the extremes found no violations. The minimum contrast ratio in the flagged samples was 5.46. Chromium verified preview retry, keyboard focus return, the guest dialog and standalone app navigation to stage one.

## Search follow-up

All 15 sitemap children passed. The homepage matched 2,119 lessons, 7,081 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. No public revision or lastmod change was required.

The daily Search Console worker last logged nine sitemap submissions on December 28 at 11:25 UTC. The December 29 03:28 UTC run inspected seven URLs and reported 7,227 of 13,130 indexed in aggregate. The 05:58 UTC crawl verified 13,130 canonical URLs. IndexNow acknowledged four News catalog revisions with HTTP 200. No individual Google or Bing verdict was available for the worksheet sample. Carry forward 2,414 tracked paths and 276 additional unresolved URLs using the existing quota-limited worker. GA4 reported api-disabled, so no traffic comparison is claimed.
