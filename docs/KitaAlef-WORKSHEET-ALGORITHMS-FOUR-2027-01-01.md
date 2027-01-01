# Worksheet coverage and Grade 4 algorithms practice · January 1, 2027

**Every eligible difficulty cell and every all-levels union has at least ten distinct worksheets.** The minimum is ten under both the live catalog count and a separate check of Hebrew tasks with age-matched lessons. This run verified the existing release. No classroom content, worksheet, public URL, publication date, worker or spending setting changed.

[Live coverage](https://kitaalef.com/api/learning/worksheet-coverage) · [Worksheet sitemap](https://kitaalef.com/sitemaps/worksheets.xml) · [All counts and curriculum review](../content/completion/worksheet-eligible-status.json) · [Dated receipts](../content/completion/worksheet-algorithms-four-jan01-live.json) · [Verified example sets](../content/completion/worksheet-road-six-jan01-live.json)

## What counted

| Measure | Verified result |
|---|---:|
| Standalone public worksheet URLs | 7,143 |
| Exact age and education bands | 17 |
| Eligible band and subject pairs | 630 |
| Difficulty cells at ten or above | 2,520 of 2,520 |
| All-levels unions at ten or above | 630 of 630 |
| Cells at exactly ten in the public inventory | 1,027 |
| Unions at exactly ten in the public inventory | 112 |
| Missing placements | 0 |
| Separate curriculum assessments | 2,141 |

We used only `eligibleSubjectsByBand` and `eligibleCoverage` under `age-matched-source-v1`. We expanded ranges to the exact eligible ages and counted canonical paths once per named level. A worksheet with four different stages can serve four levels. Its URL counts once in the union. Wildcard selections and unsupported subject combinations contribute no targets.

We compared every live result with independent URL sets calculated from the coverage response. The 630 all-level filters spanned 935 pages and returned 26,262 links. The 2,520 named difficulty filters spanned 3,570 pages and returned 92,925 links. We followed pagination for all 487 difficulty filters with more than 48 results. Within each filter, we checked every URL, its task anchor where applicable, the displayed count, and the absence of repeated links between pages. The results matched exactly. All filters were noindex and pointed to the catalog canonical.

## Independent acceptance check

We rebuilt all 6,641 static originals from [the deployed commit](https://github.com/oraskdev/eshkol/commit/a35a9240e3e7854729b1f614551e8ce068359eac) and checked 26,053 tasks for nonempty questions, answers and reasoning. Each of the 6,130 staged worksheets had four different prompts aligned with its answer key. The check for ten representatives required Hebrew instruction, a matching lesson age, a verified subject assignment, a sitemap URL and a distinct normalized task sequence at that level. Generic preschool assignments were excluded from this check. The other 502 public pages were unnecessary to prove the minimum.

The check reproduced every set of ten under `acceptedExamples` in the linked previous evidence. Those sets use 2,893 distinct worksheet URLs across the library. The stricter count had 1,278 cells and 242 unions at exactly ten. We verified the metadata of the 290 database lessons from public HTML and checked the full set of 2,138 lesson URLs against the sitemap. Five pairs required a subject review because the lesson used a broader or different label. We checked 38 worksheet links and six lessons. The material covers Grade 3 statistics with graphs, Grades 5 and 6 measurement with perimeter and volume, Grade 9 probability with ordered outcomes and reading readiness at ages 5–6 through sound recognition.

The separate curriculum list remains in `curriculumReviewByBand`. Two legacy worksheets are on age hold. Thirteen links have incomplete age overlap, six of them with no overlap. We excluded unsupported placements from the independent proof. See `liveAudit.ageHolds` and `strict.reviewLinks` for the exact items. No unsupported pair was promoted.

## Grade 4 algorithms check

[Open the ten worksheets](https://kitaalef.com/worksheets?band=%D7%93&subject=%D7%90%D7%9C%D7%92%D7%95%D7%A8%D7%99%D7%AA%D7%9E%D7%99%D7%9D) · [Read the linked lesson](https://kitaalef.com/learn/desk-computing)

Each difficulty has ten worksheets and the union has ten distinct URLs. The linked lesson and all ten worksheets explicitly cover grades 4–6. Here the selected cohort was Grade 4. We compared independent solutions to all 40 prompts with the keys and found no differences in meaning. In [sorting by adjacent swaps](https://kitaalef.com/worksheets/sorting-four-cards-neighbor-swaps-count-g3) the passes take three, one, one and zero swaps. The last pass confirms the stopping condition. In [dealing cards fairly](https://kitaalef.com/worksheets/dealing-cards-three-players-find-the-bug-g3) we stop before starting an incomplete round. With eleven cards, each of the three players gets three cards and two remain. The independent results are recorded by worksheet and difficulty. For other subjects, verification covers structure, age and subject fit, distinctness and print integrity.

All ten live pages matched their educational level, subject, description, title and worksheet search result. Each page linked back to its lesson and the lesson linked to all ten. We also rechecked the seven [Grade 6 road safety worksheets](https://kitaalef.com/worksheets/grades/6/road-safety), their three lessons and both collection pages from the latest worksheet release.

## Files, access and mobile use

- All 6,641 generated WebP first pages were distinct. The QR codes on every first-page preview and all 13,282 PDF pages decoded to their worksheet canonicals. The task and render digest matched the earlier worksheet release.
- For the 17 focus worksheets the live preview bytes matched the watermarked first pages from the release build. All 34 anonymous action and file requests returned 401. On an isolated build of the deployed commit, signed originals matched the generated files. The authorized account received 200, another account 403 and guests 401. The files were no-store and noindex. We checked both pages of all 17 files. We repeated the isolated test with a list built from live preview responses after the initial run lacked its input list. Authenticated production downloads and physical printing remain unverified. No authorized production test account was available.
- All 17 detail pages fit at 320, 390, 430, 768 and 1440 pixels in RTL. Automated main-content checks reported no violations at 320 and 1440. The minimum contrast across 486 reviewed findings was 5.46 to 1. The parcel and route examples passed keyboard, preview retry, focus return and gated save checks. Each installed PWA opened the correct first task and preview and showed the sign-in dialog.

## Release and discovery receipts

Checks ran from 2027-01-01T19:09:43.392Z to 2027-01-01T20:01:42.318463+00:00. Both GitHub branches were at 76ac91ec. The only changes above the Render release were the growth evidence files. No PRs were open at the start. The deployed application passed type checking, 2,626 tests, a production build and the [browser and installed PWA workflow](https://github.com/oraskdev/eshkol/actions/runs/53176021652). We repeated the production build for signed file checks. Earlier worksheet work in [#724](https://github.com/oraskdev/eshkol/pull/724) and [#841](https://github.com/oraskdev/eshkol/pull/841) was included. Growth changes [#842](https://github.com/oraskdev/eshkol/pull/842), [#843](https://github.com/oraskdev/eshkol/pull/843), [#844](https://github.com/oraskdev/eshkol/pull/844) and [#845](https://github.com/oraskdev/eshkol/pull/845) preserved worksheet output. Render deployment `dep-dcruqdek1f9s73blgigg` went live at 2027-01-01T18:29:50.17293Z. The live release, coverage digest and worksheet sitemap were unchanged at the end.

Homepage and public catalog counts agreed on 2,138 lessons, 7,143 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. The 14 regular sitemaps contained 13,351 distinct URLs. The 80 entries in the recent news map were already in the regular set. The worksheet map had 7,319 entries including collections. Every standalone worksheet had a lastmod. We left 397 unknown dates unset across the site, including 77 worksheet catalog or collection dates. No private, signed, preview, PDF or filtered URLs appeared in the maps. The 72 held news paths remained excluded.

The existing Search Console job reported nine sitemap submissions at 14:08:46 UTC. January 1 inspection logs totalled 1,200 checks. The last snapshot at 02:54:22 UTC showed 7,320 indexed out of 13,334 tracked, before this release. IndexNow logged 12 submissions at 10:31:19 UTC for the previous worksheet release, with HTTP 200 recorded for both collection revisions. That receipt does not enumerate the ten remaining paths. The current release has an IndexNow HTTP 200 receipt for 24 English lesson revisions at 19:05:07 UTC, with 20 paths listed. The production crawler completed all 13,351 canonicals at 19:05:04 UTC. This verification introduced no public changes requiring resubmission.

The 3,008 previously tracked public paths and the two additional worksheet paths for parcel rules and the minimum notebook price bring the follow-up list to 3,010. Of those, 1,730 are worksheet paths. Prioritize changed and high-impression, low-click pages through the existing quota-limited workflow. Google and Bing indexing of individual worksheets remains unconfirmed. GA4 reported the property API disabled. A sitemap or submission receipt cannot establish traffic or ranking.
