# Average speed with stops · Worksheet verification for January 2, 2027 UTC

**Every eligible difficulty group and all-level union still has ten or more distinct worksheets.** The live catalog contains 7,143 standalone worksheet URLs. This release revised one Hebrew worksheet in place and updated its matching lesson.

[Live coverage](https://kitaalef.com/api/learning/worksheet-coverage) · [Worksheet sitemap](https://kitaalef.com/sitemaps/worksheets.xml) · [Full counts and curriculum assessment](../content/completion/worksheet-eligible-status.json) · [Dated evidence and inspection queue](../content/completion/worksheet-speed-jan02-live.json)

## Teaching change

Pupils in grades 7–9 who open the [cycling worksheet](https://kitaalef.com/worksheets/speed-with-stops) can now follow a link to the [middle-school physics lesson](https://kitaalef.com/learn/average-speed-two-legs). It links back and works through a separate example. The [grades 10–12 lesson](https://kitaalef.com/learn/average-speed) retains its other practice links.

The application worksheet uses a journey with a rest stop. Pupils draw a timeline, compare two clocks, explain when a simple average of speeds works and find the longest rest that meets a target. A regression test caught an extra answer row before publication. The final three questions include a two-part comparison. Checks used elapsed minutes and exact time-weighted speeds, then tested every whole-minute stop from zero through 99 and verified the first value beyond the limit. The worked example was checked independently.

The [Department for Education science programme](https://www.gov.uk/government/publications/national-curriculum-in-england-science-programmes-of-study/national-curriculum-in-england-science-programmes-of-study#key-stage-3) covers average speed, distance and time at key stage 3. [OpenStax College Physics 2e](https://openstax.org/books/college-physics-2e/pages/2-3-time-velocity-and-speed) defines average speed using elapsed time. The scenarios and prompts are original.

## Verified coverage

We counted canonical paths using only the 17 exact bands and their eligible subjects under `age-matched-source-v1`. Each worksheet counted once at each applicable difficulty and once in its union. All 2,520 difficulty groups and 630 unions passed. Of these, 1,027 groups and 112 unions were exactly at ten. All 2,141 unsupported pairs remain separate in `curriculumReviewByBand`. No wildcard or new subject contributed to the result.

| Filter | בסיס | ביניים | יישום | העמקה | Unique union |
|---|---:|---:|---:|---:|---:|
| [7 physics](https://kitaalef.com/worksheets/grades/7/physics) | 87 | 87 | 93 | 87 | 93 |
| [7 science](https://kitaalef.com/worksheets/grades/7/science) | 362 | 362 | 377 | 362 | 377 |
| [8 physics](https://kitaalef.com/worksheets/grades/8/physics) | 109 | 109 | 121 | 109 | 121 |
| [8 science](https://kitaalef.com/worksheets/grades/8/science) | 349 | 349 | 370 | 349 | 370 |
| [9 physics](https://kitaalef.com/worksheets/grades/9/physics) | 128 | 128 | 140 | 128 | 140 |
| [9 science](https://kitaalef.com/worksheets/grades/9/science) | 416 | 416 | 436 | 416 | 436 |

The live coverage response matched the previous release byte for byte. We recomputed all 3,150 result sets and compared their URL and stage digests with the [full crawl](../content/completion/worksheet-loops-jan02-live.json). For the six affected subject and grade pairs we also requested all 30 selections, covering 167 live HTML pages and 7,427 card links. Counts, pagination, stage links, noindex and the catalog canonical passed. Unaffected HTML uses the earlier crawl. Each grade page and all six subject collections showed the new title and linked to the preserved worksheet URL.

The independent Hebrew check compared 6,641 static records to live facets, 2,138 lesson records and 26,053 tasks with answers and explanations. It required age overlap for the selected grade, excluded generic preschool and held ages, and used one representative per normalized prompt sequence at each level. It verified the individual stages on 6,130 multi-level sheets. All 2,520 groups and 630 unions passed without using the other 502 database worksheets. Exactly 1,278 groups and 242 unions had ten under this stricter check. All 2,520 sets of ten matched the [previous representative list](../content/completion/worksheet-road-six-jan01-live.json). We rechecked 38 specialist links and six source lessons. Only the revised questions received fresh independent answer calculations.

The new lesson match adds one accepted application worksheet to each of the three physics groups and their science parent groups, without creating another URL.

Ten older lesson links still need age review, down from eleven. Three have no age overlap. Two age holds remain. The evidence lists them in `strict.reviewLinks` and `liveAudit.ageHolds`. We excluded unsupported ages from the independent check.

## Release and delivery

Both branches started at `bd6abd90cf3e57b2685695c4ac2ef9ce86b18bfb`, with only the earlier report and tracker ahead of the live `d20aeafeda93c376d87da217cb168f3f04edd30f`. No PR was pending. [PR #851](https://github.com/oraskdev/eshkol/pull/851) merged normally. Render deployment `dep-dcs76n5bedkc73duc3kg` put `e2207c2a2d297fe19238582be53905bd4a9e5407` live at 2027-01-02 04:01:12 UTC.

After the first corrected local build ran out of memory, we ran it on its own. The production build, typecheck, 2,634 tests in 256 files and [browser workflow](https://github.com/oraskdev/eshkol/actions/runs/53241215128) passed. QR codes on 13,282 static worksheet PDF pages and 6,641 distinct first-page previews decoded to their canonical URLs. The revised signed PDF matched the build in an isolated database. The owner received 200, a different account received 403 and a guest received 401. The original was no-store and noindex. In production both guest routes returned 401 and the public watermarked preview matched the build byte for byte. No signed-in production account was used.

RTL layout checks covered 320, 390, 430, 768 and 1440 px. Keyboard zoom, dismissal, focus restoration, sign-in prompts and the installed PWA preview worked. Automated scans found no violations in the tested main content. The minimum checked contrast ratio was 5.46 to 1. The result applies to the tested states.

## Discovery and provider receipts

The five homepage counts matched 2,138 lessons, 7,143 worksheets, 2,260 guides, 400 coloring pages and 60 games. All twelve selected pages returned indexable canonical HTML. We checked the worksheet and lesson titles, descriptions, age, reciprocal links, catalog search and the original lesson. The worksheet and matching lesson both have a revision date of `2027-01-02T03:19:26.293Z`.

At 2027-01-02 04:38:41 UTC, 14 regular maps contained 13,391 distinct URLs. The rolling news map contained 80 recent entries. Every standalone worksheet had a date. Across regular maps 391 entries lacked dates, including 71 non-detail worksheet entries. Existing missing dates stayed unset.

The release crawler verified 13,391 canonicals. IndexNow returned HTTP 200 for the worksheet at 2027-01-02 04:37:05 UTC and the lesson at 2027-01-02 04:37:05 UTC. The observed Search Console submission covered nine sitemaps at 2027-01-01 14:08:46 UTC. The last observed batch before deployment logged 4 URL inspections at 2027-01-02 03:25:51 UTC and a sitewide snapshot of 7,374 indexed out of 13,391.

Nine logged batches used the entire 1,200-inspection daily allowance before this release. No extra inspection request was sent. Neither provider supplied an individual indexing verdict for the revisions. All 3,063 unresolved public paths remain in `inspectionFollowUp`. Continue with the existing runner, prioritizing revised pages and high-impression queries with low click-through rates. GA4 reported API disabled, so a comparable traffic measurement was unavailable.
