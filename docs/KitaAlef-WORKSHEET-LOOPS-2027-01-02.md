# Hebrew worksheet coverage and nested loops · January 2, 2027 UTC

**All 2,520 eligible difficulty groups and all 630 all-level unions have at least ten distinct printables.** The public inventory has 7,143 standalone worksheet URLs. The revision improved one existing worksheet and its lesson. No URL was added or removed.

[Live coverage](https://kitaalef.com/api/learning/worksheet-coverage) · [Worksheet sitemap](https://kitaalef.com/sitemaps/worksheets.xml) · [Every count and curriculum review pair](../content/completion/worksheet-eligible-status.json) · [Live checks and URL follow-up](../content/completion/worksheet-loops-jan02-live.json)

## What a pupil can practice

The [Hebrew enrichment worksheet](https://kitaalef.com/worksheets/nested-loop-trace) asks pupils in grades 7–9 to trace the score through nested loops. They distinguish an update from a printed value, locate the first effect of an unintended reset and infer the increment from a target in a longer run. A separate calculation using cumulative step counts and an iterative test agreed on all three answers. The [matching computer science lesson](https://kitaalef.com/learn/loop-counter-and-value) includes a different worked example. Both pages link to each other. The [earlier elementary lesson](https://kitaalef.com/learn/coding-loops) retains its own resources.

We checked age and topic against the [Department for Education key stage 3 computing programme](https://www.gov.uk/government/publications/national-curriculum-in-england-computing-programmes-of-study/national-curriculum-in-england-computing-programmes-of-study#key-stage-3) and loop behavior against the [Python tutorial](https://docs.python.org/3/tutorial/controlflow.html#the-range-function). We removed the elementary subject label from this worksheet. No change to the age eligibility policy was needed.

## Coverage and exceptions

We used the 17 exact bands in `eligibleSubjectsByBand` under `age-matched-source-v1`. Each canonical worksheet path counts once in an applicable named difficulty and once in its union. The independently computed sets matched `eligibleCoverage` and all pre-release URL sets. The 2,141 unsupported pairs remain in `curriculumReviewByBand`. No wildcard or unsupported pair contributed to the target.

| Inventory | Difficulty groups passing | Unions passing | Groups at ten | Unions at ten |
|---|---:|---:|---:|---:|
| Live eligible URLs | 2,520 | 630 | 1,027 | 112 |
| Hebrew tasks with age-matched lessons | 2,520 | 630 | 1,278 | 242 |

The HTML check ended at 2027-01-02 03:02:05 UTC. It compared all 4,505 paginated result pages and 119,187 card links against the API and the [previous full crawl](../content/completion/worksheet-algorithms-four-jan01-live.json). Counts, distinct URLs, stage links, pagination, noindex and the catalog canonical matched in every filter. The evidence includes a dated digest per filter.

| Computer science in each of grades 7, 8 and 9 | בסיס | ביניים | יישום | העמקה | Unique union |
|---|---:|---:|---:|---:|---:|
| Live catalog | 109 | 109 | 138 | 110 | 139 |
| Independent Hebrew check | 109 | 109 | 121 | 110 | 122 |

The stricter check used 6,641 static worksheets and 2,138 lesson records. It required distinct normalized prompts, nonempty answers and explanations, the actual stage for each selected difficulty and subject and age evidence for that cohort. It checked all 26,053 answer rows structurally. Only the revised tasks and example received independent arithmetic verification in this run. The 502 other database worksheets were unnecessary to reach ten. All 2,520 [sets of ten examples](../content/completion/worksheet-road-six-jan01-live.json) matched. We checked 38 specialist worksheet links against six lessons where subject labels alone were insufficient.

Two age holds remain outside coverage. Eleven older lesson links still need age review, down from twelve. Four have no age overlap. The independent check excluded unsupported ages. See `liveAudit.ageHolds` and `strict.reviewLinks` for the individual records.

## Release and access

[PR #850](https://github.com/oraskdev/eshkol/pull/850) merged normally. Render deployment `dep-dcs5d56k1f9s73btjiug` served `d20aeafeda93c376d87da217cb168f3f04edd30f` from 2027-01-02 01:58:44 UTC. Both branches started at `55d33100b00362d31ffd582fff3500f9471769c8`. Its tracker changes followed the prior live release `3e4d957c29063ff4da411362de34fcea659b7a2d`. The initial discovery check covered twelve paths, including the prior worksheet work.

The production build passed, as did 2,632 tests across 255 files and [the browser workflow](https://github.com/oraskdev/eshkol/actions/runs/53228769321). We decoded the canonical QR on 13,282 PDF pages and 6,641 distinct first-page previews in the build. For the revised worksheet the signed original matched the build in an isolated database. Owner access succeeded, a second account received 403 and a guest received 401. The response was no-store and noindex. We did not use a signed-in production account. Both live guest routes returned 401 and the public watermarked WebP matched the local first page byte for byte.

Live RTL layout checks covered 320, 390, 430, 768 and 1440 px. We checked keyboard zoom and dismissal, focus restoration, sign-in prompts and standalone PWA preview. Automated main-content scans found no violations. The lowest contrast ratio from the flagged text styles was 5.46 to 1. These checks do not establish full accessibility conformance.

## Search discovery

The five homepage counts matched the catalogs at 2,138 lessons, 7,143 worksheets, 2,260 guides, 400 coloring pages and 60 games. The [grade 7](https://kitaalef.com/worksheets/grades/7), [grade 8](https://kitaalef.com/worksheets/grades/8) and [grade 9](https://kitaalef.com/worksheets/grades/9) pages each linked to the worksheet by title and to the corresponding computer science filter. Catalog searches found the revised resources. The worksheet and both lesson pages returned 200 with indexable HTML and self-canonicals. Titles, summaries, age metadata and lesson links matched the content.

At 2027-01-02 03:02:17 UTC, 14 regular sitemaps contained 13,391 distinct URLs. The rolling news map contained 80 entries from the regular maps. Every standalone worksheet had a date. The revised worksheet and matching lesson carried `2027-01-02T01:12:22.323Z`. The old lesson had no recorded modification date. Across regular maps 391 entries lacked a date, including 71 non-detail worksheet entries. We left these dates unset.

The release crawler verified 13,391 canonical pages. IndexNow returned HTTP 200 for the [worksheet](https://kitaalef.com/worksheets/nested-loop-trace) at 2027-01-02 02:58:39 UTC and [lesson](https://kitaalef.com/learn/loop-counter-and-value) at 2027-01-02 02:58:39 UTC. The latest observed Search Console submission covered nine sitemaps at 2027-01-01 14:08:46 UTC. The quota-limited workflow reported 149 inspections at 2027-01-02 03:07:34 UTC and a sitewide snapshot of 7,356 indexed out of 13,391.

Neither provider supplied an individual indexing verdict for the revisions. All 3,056 unresolved public paths remain in `inspectionFollowUp`, including the worksheet, both lessons and the three grade pages. Continue with the existing runner, prioritizing changed URLs and high-impression queries with low click-through rates. GA4 reported API disabled, so no comparable traffic measurement was available.
