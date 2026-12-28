# Hebrew reading and story order in Grades 1–3 · December 28, 2026

[PR 769](https://github.com/oraskdev/eshkol/pull/769) reached production and handoff through regular merge `066d4249715044f790b53eab9ec4496d1438344a`. Render deployment `dep-dcp5gr95efls73fls6ng` went live at 12:53 UTC. Both branches had started at `15f7d22b`, with evidence-only changes after live `8ae23e80`. The conflicting [Grade 6 PR 724](https://github.com/oraskdev/eshkol/pull/724) remains separate. [Release evidence](../content/completion/worksheet-066d4249-live.json) includes the URL checks, print and answer receipts, source exceptions and pending inspections.

## What changed

[Grandma’s dreidel](https://kitaalef.com/worksheets/hanukkah-reading-grandma-dreidel) now asks readers to locate a detail, order events, distinguish two similar objects and retell the story using evidence. The [Grades 1–3 lesson](https://kitaalef.com/learn/story-sequence-order) explains why something happening earlier need not make the next event happen. It also links to [the seed diary](https://kitaalef.com/worksheets/story-order-seed-v4), [Tamar’s morning](https://kitaalef.com/worksheets/morning-routine-sequence-v4) and [repairing mixed-up stories](https://kitaalef.com/worksheets/story-order-find-mistake-t11). Readers can listen and respond orally. All four worksheets retain their URLs, age bands and subjects.

[IES K–3 practice guide](https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/readingcomp_pg_092810.pdf), recommendation 2, supports identifying story structure and ordering pictures with younger readers. Two downloads matched the recorded digest. The Hebrew stories are original. Independent checks of the 16 prompts and keys used textual clues and valid event orders. Enumerating the permutations gave one solution for each of the three letter-order problems. Open-ended prompts include example answers and criteria.

## Coverage and quality gaps

The [production API](https://kitaalef.com/api/learning/worksheet-coverage) and [worksheet sitemap](https://kitaalef.com/sitemaps/worksheets.xml) agreed on 7,081 unique standalone URLs. Using age-matched-source-v1, 7,069 URLs participate in eligible pairs, with 7,028 after removing general preschool labels. All 2,484 difficulty cells and 621 unique all-level unions reached ten. Exactly 1,052 cells and 116 unions are at ten. A separate check using 6,528 eligible exact-age static printables with distinct task sets also passed. The [curriculum assessment](../content/completion/worksheet-eligible-status.json) keeps 2,150 unsupported combinations separate.

All 30 filter combinations for Hebrew and reading comprehension in Grades 1–3 matched the API across 76 public result pages. The four named levels linked to their own stages. Filter pages carried noindex and the collection canonical. The reading comprehension unions were 10, 16 and 16. Broader Hebrew unions were 174, 212 and 220.

We confirmed 272 source lesson pages covering the 621 eligible pairs. Five source lessons have no direct worksheet link, listed in the evidence under lessonChecks. A stricter review checks whether each static printable links directly to a lesson for its own age. The list dropped from 57 to 56 papers, with 49 disjoint and seven partially overlapping age ranges. Grade 1 comprehension now passes. Six pairs still fall below ten in this separate review across 24 difficulty cells.

| Cohort | Subject | Direct age matches at each level among static printables | Remaining work |
|---|---|---:|---|
| Grades 7, 8 and 9 | English reading comprehension | 0 | Ten shared four-level sheets point to Grades 4–6. Seven additional application-only sheets have verified matching lessons and backlinks. |
| Preschool 5–6 | English | 3 | Review the ten older lesson links and replace unsuitable tasks. |
| Preschool 5–6 | Language and story | 9 | One exact-age paper needs a better lesson. Exclude general preschool labels. |
| Grade 3 | Holidays | 9 | The Grades 1–3 Hanukkah story links to a preschool 4–5 lesson. |

## Verification

The production build and [browser workflow](https://github.com/oraskdev/eshkol/actions/runs/52293120297) passed. A concurrent focused test reset the isolated test schema during the first suite run. A clean sequential rerun passed all 2,132 tests. The local print audit decoded canonical QR codes on all 13,158 PDF pages and 6,579 static previews. All eight revised worksheet pages were visually checked. All four public watermarked previews matched the local first pages byte for byte. The two lesson previews had matching content and QR destinations with small rendering differences.

Live guest action and file requests returned 401. No authorized production account was available. In the isolated build, all four worksheet and two lesson downloads returned 401 for guests, 403 for another account and 200 for the owner, with no-store, noindex and correct QR footers.

Nine pages fit at 320, 390, 430, 768 and 1440 px. Keyboard preview, failed-image retry, Escape focus return, the sign-in gate and installed Chromium stage navigation passed. Main-content axe checks at both extremes reported no violations. Contrast needed separate checks. Computed foreground and background colors gave 5.46 to 1 for the primary button, 14.91 to 1 for secondary actions and at least 9.68 to 1 for the preview text under a conservative watermark estimate. Physical print and full assistive technology checks remain open.

## Search follow-up

All 15 current child sitemaps, including the recent-news feed, passed discovery. Nine revised canonicals returned direct 200 responses with matching metadata, links and December 28 lastmod. The homepage matched 2,106 lessons, 7,081 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. The same release reported zero remaining across the stated inventory targets. The recent-news sitemap listed ten distinct December 28 stories in each of four languages.

## Content priorities

Forty of the 56 worksheets under review fall in four groups of ten. Preschool 5–6, Grades 7–9 and Grades 10–12 English all point to Grades 4–6 material. Grade 4 financial literacy points to Grades 7–9. Check each task against a suitable lesson before deciding whether to revise the task or change its link. Another example is [the middle-school median worksheet](https://kitaalef.com/worksheets/median-outlier), which links to a university topic.

Ten university English worksheets need age-matched source evidence and two science worksheets have unresolved age assignments. All twelve stay outside the eligible worksheet total. The curriculum review list is not an authoring backlog.

The Russian hub lists 135 lessons and 270 worksheets, despite older tracker wording. No preschool band appears in those Russian resources. The static Arabic catalog has 210 lessons and 540 worksheets, including eight lessons and 24 sheets for ages 5–6. No younger preschool band appears there. These are potential areas for language expansion, separate from the approved grade and subject targets.

## Provider evidence

The release crawler verified 13,077 canonicals at 13:27 UTC. IndexNow acknowledged both revised lesson URLs with HTTP 200 at 13:28. The existing revision runner has no individual receipt for worksheet or grade page edits. No Bing reporting key was configured. Search Console logged nine sitemap submissions at 11:25 UTC and two inspections at 02:50 UTC with 7,138 of 13,075 indexed sitewide before the release. These receipts do not establish Google indexing for any revised page. Carry forward 2,338 active inspection paths and another 299 unresolved URLs after deduplication.
