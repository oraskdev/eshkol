# Live worksheet coverage and pending Hebrew civics · December 31, 2026

**Publication blocked.** [PR #816](https://github.com/oraskdev/eshkol/pull/816) merged normally into `claude/affectionate-wozniak-jp5i6d` and `kitaalef-v2-handoff` at 06:41 UTC. Render canceled build `dep-dcqvi7lbedkc7388c9cg` for `fbd95504eeb48b07df27cbc9143c19a3e1ce07df` at 06:41:35 UTC because the workspace had exhausted this billing period’s build pipeline minutes. No extra deploy, subscription, cap change or worker was requested. No new civics material is credited to production.

## Civics recheck at 07:17 UTC

The release, both branch tips and the build failure were unchanged at the start of this check. The coverage response, worksheet sitemap and lesson sitemap matched the recorded hashes. Rebuilding the URL sets confirmed all 2,520 difficulty groups and all 630 unions. The 50 language review filters matched live HTML. The five unpublished paths still returned 404. Both grade hubs retained their earlier versions.

Grades 5 and 6 share ten live civics papers per level, eight in Hebrew and two in Arabic. Each paper had four task anchors, a matching lesson link and a self-canonical page. All ten watermarked previews matched the verified image hashes and decoded to their own worksheet URLs.

The [secret ballot worksheet](https://kitaalef.com/worksheets/class-secret-ballot-count-g3) passed keyboard, retry, preview and sign-in checks at 320, 390, 430, 768 and 1440 pixels. The installed app opened the selected stage and required sign-in to save. Contrast review at both endpoint widths found a minimum ratio of 5.46 to 1. The signed civics files were rechecked from the isolated build. The production deployment and its search receipts remain pending.

## Current production

Render deployment `dep-dcqu5n6k1f9s739g5ka0` and the public progress endpoint identified `60cf3eaf82fcbee2bd990ddb1fcf3e5da4eaeb69`. The only intervening changes before #816 were the stream activity verification records at `bede841c`. The [live API](https://kitaalef.com/api/learning/worksheet-coverage) and [worksheet sitemap](https://kitaalef.com/sitemaps/worksheets.xml) agreed on 7,121 standalone worksheet URLs. Under the API’s age-matched-source-v1 policy, 7,109 contribute to eligible combinations. Excluding generic preschool labels leaves 7,068 and the same passing totals.

| Exact eligible scope | Pass | Exactly 10 | Below 10 |
| --- | ---: | ---: | ---: |
| Named difficulty groups | 2,520 | 1,055 | 0 |
| Unique URL unions across all four levels | 630 | 119 | 0 |

The recount used only eligibleSubjectsByBand and compared all cells with eligibleCoverage. It deduplicated by worksheet URL and compared every all-level set to the union of its four named levels. A second count required distinct normalized prompts, complete solutions, exact worksheet ages and a linked lesson covering the same grade. Its minimum was also ten. The unchanged 6,619 static worksheet records matched the [prior print manifest](../content/completion/worksheet-fc6b18ce-live.json). This run checked selected files, without printing every sheet again.

The [coverage inventory](../content/completion/worksheet-eligible-status.json) keeps 2,141 unsupported pairs under `curriculumReviewByBand`. Require age-matched source evidence before promotion. Thirteen linked lessons still need age review, including six with no overlapping grade. [PR #724](https://github.com/oraskdev/eshkol/pull/724) remains open and conflicting. Its seven worksheets and three lessons were excluded. Grade 6 road safety already has ten distinct results per level.

## Hebrew instruction review

The separate language review still finds 36 groups under ten across nine pairs. Requiring the attached lesson to cover the grade as well gives 40 groups across ten pairs. No new deficit was added to the official denominator.

| Subject and cohort | Current Hebrew sheets at each difficulty |
| --- | ---: |
| Civics in grades 5 and 6 | 8 |
| Calendar in grades 7–9 | 8 |
| Arabic in grades 10–12 | 6 |
| Arabic for ages 5–6 | 4 |

The additional lesson condition also leaves nine per level in grade 3 measurement and time. The pending civics material would close eight Hebrew difficulty gaps if the live checks pass.

## Publication handoff

The new lesson and two four-stage Hebrew worksheets use [Articles 12 and 16 of the Convention on the Rights of the Child](https://www.unicef.org/child-rights-convention/convention-text). The school scenarios are fictional. The choir can attend only second recess, so switching activities on day two lets the group try both. Independent enumeration found two valid orders. In the privacy case, removing a name still leaves a unique role that can identify the writer. A low shelf by the free wall meets both requests. A clear passage alone does not show that everyone can reach the shelf.

| Pending path | Production check after the failed build |
| --- | --- |
| `/worksheets/yard-committee-g56` | 404, absent from sitemap |
| `/worksheets/private-notes-g56` | 404, absent from sitemap |
| `/learn/students-have-a-say` | 404, absent from sitemap |
| `/worksheets/grades/5/civics` | 404, absent from sitemap |
| `/worksheets/grades/6/civics` | 404, absent from sitemap |
| `/worksheets/grades/5` and `/worksheets/grades/6` | 200, earlier revision at 02:49:55 UTC, no new links |

The production build, 2,307 tests and [browser and installed PWA workflow](https://github.com/oraskdev/eshkol/actions/runs/52915044741) passed. Signed requests on the isolated build returned 200 to the owner, 403 to a different account and 401 to a guest. Both two-page PDFs and first-page previews were checked visually. All four PDF footer codes and both preview codes resolved to their worksheet paths. No authenticated production download or physical print was performed.

When build minutes renew, reconcile both branches and the live SHA before deploying. Use the normal release containing #816. Verify these seven paths, the revised timestamps, the ten filtered civics result sets, all four task anchors, previews, protected files, accessibility, installed app and search receipts. Keep unpublished paths outside the live inspection queue.

## Public discovery and search

The public filters matched the API across all 119 unions at the minimum, 50 language review results, 15 science results and five road safety results. All 12 live pages fit at widths of 320, 390, 430, 768 and 1440 pixels. Automated accessibility checks at the smallest and largest widths reported no violations. The minimum reviewed contrast ratio was 5.46 to 1. Chromium opened the first task from the filtered list in installed mode, displayed the preview and required sign-in to save. No physical device was tested.

The five homepage counts matched the catalogs with 2,132 lessons, 7,121 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. All 15 child sitemaps contained 13,278 distinct URLs in total. The latest worksheet batch passed checks for two canonical papers, a lesson, nine grade and subject pages, titles, search, direct links, indexing directives, revision dates and filtered HTML. Six anonymous file and action requests were denied. The two live watermarked previews matched the verified build and both retained original PDFs passed QR checks on each page.

The latest observed December 30 Search Console submission covered nine sitemaps at 12:30 UTC. The December 31 check at 03:19 UTC logged one inspection and an aggregate of 7,262 of 13,278 indexed. The earlier grade collection receipt at 03:56 UTC and the eight news updates at 05:55 UTC predate #816. There is no publication or indexing receipt for the new civics URLs. Carry forward 2,604 active inspection paths and 253 other unresolved URLs, using the existing quota and prioritizing new pages and high-impression pages with few clicks. No Google or Bing indexing verdict follows from a sitemap or IndexNow submission.

[Detailed evidence and pending paths](../content/completion/worksheet-civics-dec31-pending.json) · [Master tracker](../content/completion/master-operations.json)
