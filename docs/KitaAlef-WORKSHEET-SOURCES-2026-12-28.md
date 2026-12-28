# Worksheet coverage and lesson age review · December 28, 2026

[Live release evidence](../content/completion/worksheet-cb11d8be-live.json) · [Every eligible set and the separate curriculum list](../content/completion/worksheet-eligible-status.json) · [Earlier Grade 6 review](KitaAlef-WORKSHEETS-2026-12-28.md)

**All 2,484 eligible difficulty cells and 621 all-levels unions passed the URL count.** The current check also found 67 links to lessons whose stated ages do not cover the full worksheet range. These links require editorial review. The count alone cannot certify every historical answer or every instructional choice.

## Release and count

At 07:18 UTC Render deployment `dep-dcovnmjbc2fs738v1bf0` served `cb11d8be7d090c675e35728a4b621a824db5ca19`. Both branches started at `dc8bdd66`, five evidence files ahead. The public progress endpoint confirmed the release before and after the review. The [coverage API](https://kitaalef.com/api/learning/worksheet-coverage) and [worksheet sitemap](https://kitaalef.com/sitemaps/worksheets.xml) retained their prior hashes. All 7,081 standalone worksheet URLs matched exactly and had modification dates.

The independent recount used the 17 bands in `age-matched-source-v1` and checked the published eligible summary. Each direct all-level set matched the union of בסיס, ביניים, יישום and העמקה by URL. Wildcards were excluded. The 2,150 unsupported pairs remain in `curriculumReviewByBand`. They require age-matched sources before promotion.

| Recount | Distinct worksheets used | Cells passing | Unions passing |
| --- | ---: | ---: | ---: |
| Public filters | 7,069 | 2,484 | 621 |
| Exact preschool cohorts and matching grades | 7,028 | 2,484 | 621 |
| Static printables with distinct tasks and matching ages | 6,528 | 2,484 | 621 |

Exactly 1,052 public cells and 116 public unions have ten papers. The stricter count also passed after deduplicating each level’s prompts. Any grade reassignment needs a fresh recount. No new entry, public revision date, deployment or submission was warranted by the count.

## Curriculum and discovery

All 6,579 static records matched the live age, subject and difficulty metadata. The 2,104 lesson records, including 290 editorial snapshot lessons, appeared in the learning sitemap. For each pair we selected a lesson for that grade or exact cohort. In 602 cases the subject matched directly or through a declared parent. In 19 cases an age-matched paper supplied the subject connection to an age-matched lesson. All 272 distinct selected lessons returned direct 200 responses, self-canonicals, indexable directives, descriptive metadata and the expected age label. The evidence lists each association under `sourceReview.eligibleSources`.

**Review the worksheet’s own lesson link separately.** Sixty of the 67 flagged worksheets link to lessons with disjoint age ranges. Seven have partial overlap. All 67 links worked in both directions. See `sourceReview.review` for each URL, overlap and affected bands. Start with [Grade 1 English](https://kitaalef.com/learn/colors-in-context-grade-1). Its ten grades 1–3 worksheets link to grades 4–6 workshops. For example, compare the [sandwich request](https://kitaalef.com/worksheets/en-choice-snack) with the [two-condition lesson](https://kitaalef.com/learn/english-workshop-choice). Check reading support and task fit before changing assignments. The age of a related lesson alone does not determine the worksheet’s age.

Five selected lessons had no direct worksheet detail link in the main HTML. Review discovery for [atlas indexes](https://kitaalef.com/learn/atlas-index-search), [attrition](https://kitaalef.com/learn/attrition-bounds), [dialogue](https://kitaalef.com/learn/bible-dialogue), [budgeting](https://kitaalef.com/learn/budgeting-decisions) and [the school year](https://kitaalef.com/learn/school-year).

## Grade 6 road safety and print checks

The [Grade 6 hub](https://kitaalef.com/worksheets/grades/6/road-safety) linked all ten worksheets and retained its December 23 date. Five public filter views showed the same ten unique URLs with the expected stage anchors, noindex and library canonical. Detail and lesson metadata, dates, reciprocal links, NHTSA source bytes and all 40 task digests matched the earlier review. [PR #724](https://github.com/oraskdev/eshkol/pull/724) conflicts at `dd6080d5`. Its original three-paper baseline is obsolete. None of the seven proposed printables or three proposed lessons appeared in the respective sitemaps. The PR remains open for editorial review.

The isolated production build at `5e13a9a7` uses the same worksheet content and print code. We reopened all 6,579 local PDFs, decoded 13,158 footer QR codes and checked all 6,579 first-page preview codes against their canonical destinations. The task and preview manifest matched the earlier receipt. All ten live watermarked previews matched the corresponding local files byte for byte. The signed download flow on that build returned 200 for the owner, 401 for guests and 403 for another test account. Owner responses had no-store and noindex. The ten originals and all 20 footer destinations matched. Live anonymous actions and file requests returned 401. No authorized production test account was available for fresh signed downloads. The earlier live signed evidence remains dated December 27. Physical printing remains unverified.

Live keyboard zoom, focus return and the save gate passed at 320, 390, 430, 768 and 1440 px. The 320 px retry recovered from a simulated preview failure. Axe reported zero violations and flagged contrast for manual review. The earlier contrast measurement applies to the unchanged image and styles. The installed app reached the correct first stage and sign-in gate at 500 px.

## Search receipts

All 15 child sitemaps passed discovery. The five linked homepage counts matched 2,104 lessons, 7,081 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. Render verified 13,075 release canonicals at 06:52 UTC. IndexNow acknowledged eight News revisions only. Bing Webmaster reporting still lacks a configured key.

The latest observed Search Console receipt recorded nine sitemap submissions on December 27 at 10:49 UTC. The December 28 inspection summary at 02:50 UTC reported 7,138 of 13,075 indexed sitewide, before this deployment. Individual Google verdicts remain unverified. Preserve the [2,301 pending paths](../content/completion/exposure-dec28-live.json), including 1,542 under /worksheets/. The evidence lists another 321 checked URLs outside that list under `additionalURLsWithoutInspectionEvidence` for review within existing quotas. No jobs or limits changed.
