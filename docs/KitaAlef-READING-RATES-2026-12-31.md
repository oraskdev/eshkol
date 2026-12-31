# Click-through rates and classroom coverage by publication day

December 31, 2026 · 2026-12-31T20:18:40+00:00 · [PR #830](https://github.com/oraskdev/eshkol/pull/830) · [Browser and installed PWA checks](https://github.com/oraskdev/eshkol/actions/runs/53029035252) · [Verification data and outstanding paths](../content/completion/reading-rates-dec31-pending.json)

## Release status

Both the Render production branch and kitaalef-v2-handoff started at 060b0c6f with #829 included. The open road safety work in #724 stayed separate. No daily-news55 PR was open. The regular merge 1b222c0e19e12a2dab36164dabaf4467cbac6e51 reached both branches. Render canceled dep-dcrbgggm7kps738deo9g because build pipeline minutes ran out. Release 60cf3eaf82fcbee2bd990ddb1fcf3e5da4eaeb69 remains public. No queue changes, retries, new jobs or spending changes.

Keep #816 through #830 pending until the deployed commit and public pages match. Of 72 affected paths, 11 new worksheet-track paths still returned 404. Five grade pages, four catalogs and 52 existing articles returned 200 on the previous release. No pending classroom activity was visible there.

## Content gaps on the live release

The December 31 Jerusalem news target is met. Ten distinct reports have ten Hebrew, ten English, ten Arabic and ten Russian editions, leaving zero missing translations. All 40 editions matched the source files, titles, descriptions, visible and structured KitaAlef Team author, citation, original publication time, modification date, reciprocal language links and canonical HTML. All 40 illustration variants matched local assets. Each RSS feed matched ten dates, titles and identifiers. The regular news sitemap held 492 editions and the rolling 48-hour sitemap held 80. The 68 held paths remained absent and returned 404.

All four catalogs carried the same 123 stories. Each language had 123 distinct headlines and 123 distinct summaries. The primary citations represented 32 hosts. All 120 live classroom links reached the corresponding activities. Counts below measure discoverable activity links per original story. Inline questions and student use are separate.

| Window | With a live activity | Missing live | Awaiting deployment | Remaining if all pass |
| --- | ---: | ---: | ---: | ---: |
| Dec 31 | 1 of 10 | 9 | 6 | 3 |
| Last 48 hours | 8 of 20 | 12 | 6 | 6 |
| Dec 24–30 | 17 of 39 | 22 | 7 | 15 |
| Entire news catalog | 30 of 123 | 93 | 13 | 80 |

The windows overlap. The remaining Dec 31 candidates cover cultural restitution, ski steering and two guitars. No additional story was published. December 29 had the thinnest coverage of the four publication days in the previous week, with one linked activity in nine reports. The other days had six of ten, three of ten and seven of ten. December 24–26 had no published stories. The source check covered 156 weekly editions and rechecked all 22 originals without links.

## Lesson depth

The detailed explanation target of 1,000 is met, but 1,098 of the 2,132 lessons have no dedicated worked explanation. Each live learning sitemap slug matched a lesson in the catalog or editorial snapshot. The application registry matched the public count of 1,034. A sample of eight lessons with and eight without the section matched the live HTML in all 16 cases. Lessons can still contain inline examples or teaching material.

| Catalog label | Missing dedicated explanation | Total |
| --- | ---: | ---: |
| Grades 7–9 | 266 | 526 |
| Grades 4–6 | 183 | 395 |
| University | 54 | 56 |
| English as a subject | 88 | 109 |
| Computational thinking | 59 | 69 |
| Mathematics | 55 | 185 |
| Biology | 53 | 80 |

The age and subject rows overlap. For broad reach, start with grades 7–9. For the highest uncovered share among these cohorts, start with university lessons. By lesson language, 917 of 1,778 Hebrew, 106 of 210 Arabic and 75 of 144 Russian lessons lack that section. The evidence file includes the full breakdown and sample URLs.

## Product awaiting deployment

The [University of Hawaiʻi roundup](https://www.hawaii.edu/news/2026/12/28/top-uh-research-stories-in-2026/) passed the original and correction checks. The grades 7–9 activity asks why a less frequently displayed school headline might get fewer clicks despite a higher click-through rate. The invented example measures no real readers. Dividing 45 by 300 gives 15 per hundred. Dividing 30 by 120 gives 25. The gap is 10 percentage points. At the second rate, 45 clicks require 180 total displays, including the first 120. The activity explains why clicks cannot establish completed reading.

Check [Hebrew](https://kitaalef.com/news/hawaii-research-list#reading-rates), [English](https://kitaalef.com/en/news/hawaii-research-list#reading-rates), [Arabic](https://kitaalef.com/ar/news/hawaii-research-list#reading-rates) and [Russian](https://kitaalef.com/ru/news/hawaii-research-list#reading-rates) after deployment. The four articles and catalogs share revision 2026-12-31T19:46:24.471Z. The original publication time remains 00:31:29.841 UTC. Local tests verified search, filtered noindex, article links, bylines, all 52 pending localized activities together and 24 eligible recent entries at test time.

The private weekly panel separates days with activities for every ready article, some articles or none. It leaves out days with no complete article. A dated keyboard link takes editors to the original stories for each uncovered day, oldest first. Unavailable data keeps its own status. The panel uses aggregate publication data and contains no classroom or individual analytics.

## Verification

The initial suite found a deadline test still using the newly covered article as an example of missing practice. The revised test uses a different uncovered story and checks that the roundup is excluded. Only the test file changed after the local build. The production build passed with routing volume and filesystem tracing warnings. Isolated PostgreSQL runs passed 33 focused tests and 2376 tests in 245 files. The GitHub Chromium workflow passed. Five widths from 320 through 1440 pixels fit the local and live catalogs and articles. Local checks included keyboard focus, mobile touch, blank, partial and correct answers, reset and scoring after edits. Each A4 activity fit on page two with response lines. The closed student version omitted the numerical key. The expanded teacher version showed the four worked answers. Scoped accessibility scans found no violations on the activity at 320 and 1440 pixels or on the private day panel at all five widths.

In synthetic sessions only the national super-admin saw dashboard and export data. Tests included five date filters, 14 additional routes per role, a held correction, expired export windows and a keyboard jump to a day with no linked activity. All 16 live anonymous requests withheld data and returned no-store and noindex. Private authenticated production checks remain open. No private screenshots are included.

## Editorial handoff for January 1

The run checked 70 feeds, including three secondary feed errors. Ten Google Trends terms produced no matches for today's ten verified reports. The existing 43 leads remain unpublished. Seven passed paragraph rechecks. Fifteen of 43 matched both headline and canonical in the broader review, with 13 retrieval or validation issues. These checks overlap. Recheck dates, sources, corrections, educational relevance and illustration rights before any selection.

* For the university AI teaching lead, compare the [Rochester guidance](https://www.rochester.edu/provost/gen-ai-education/) with the [Colby course example](https://news.colby.edu/story/experiencing-art-through-language_using-ai/). Use the course as background. Confirm a timely development and distinguish local policy from other campuses.
* For the Georgia university award, the [issuer archive](https://www.georgiatrend.com/category/georgian-of-the-year/) did not corroborate the announcement during this check. Hold for confirmation and an education angle. A Johns Hopkins feed item had no retrievable article through the existing publisher checks and was excluded.

## Discovery and operations

All 15 sitemap children were checked, including the rolling news file. Across 13,278 distinct URLs the restricted route and hold checks passed. All five homepage counts matched the public catalogs, with 2,132 lessons, 7,121 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. The [acceptance counts](https://kitaalef.com/api/editorial/progress) record 2,246 guides, 53,539 worked exercises, 1,034 detailed explanations, 330 tools and games, 300 calendar and institution pages, 12,148 non-news pages and 110 healthy sources. No pending change receives live credit.

The [worksheet coverage](https://kitaalef.com/api/learning/worksheet-coverage) check matched 7,121 distinct worksheet URLs, 2,520 eligible cells and 630 unions at ten or more under age-matched-source-v1. Two age reviews remain separate. The [worksheet report](KitaAlef-CALENDAR-WINDOWS-2026-12-31.md) lists 36 Hebrew-only gaps across nine pairs. The local combined fixture showed 16 across four pairs after the pending calendar and civics additions. Leave acceptance and individual print checks to that track.

The December 31 Search Console job reported nine sitemap submissions at 13:15 UTC. The 03:19 UTC job recorded one inspection and aggregate coverage of 7,262 of 13,278. The 05:55 UTC IndexNow responses covered eight earlier URLs on the live release. The eight new revision markers matched locally. There is no new provider receipt or URL-level indexing verdict for these revisions. Retain [2,604 active paths and 253 additional unresolved URLs](../content/completion/stream-means-dec31-live.json). Check Google and Bing through the existing runners once the new release serves.

GA4 reported api-disabled at 05:23 UTC. Alert and report jobs completed at 20:15 UTC. Delivery remains unverified. Continue tracking requirements in the [master record](../content/completion/master-operations.json), including private analytics, quality checks, search evidence and production acceptance.
