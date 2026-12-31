# Counting internship participants across terms

December 31, 2026 · 2026-12-31T17:11:26+00:00 · [Evidence and affected paths](../content/completion/intern-count-dec31-pending.json) · [PR #826](https://github.com/oraskdev/eshkol/pull/826) · [Public browser and installed PWA checks](https://github.com/oraskdev/eshkol/actions/runs/53003342426)

## Release and remaining gaps

Both branches began at `a0cd949a`. The only pending PR was [road safety #724](https://github.com/oraskdev/eshkol/pull/724), owned by the worksheet track. There was no daily-news55 PR. The [previous report](KitaAlef-SEABED-PROFILE-2026-12-31.md) records the earlier pending changes.

The tested product reached both branches in regular merge `47b52fc79eed000cc0feb8dfb8b68f3c56f865b5`. Render canceled `dep-dcr8oru1egvs73f1gam0` after the workspace exhausted its build pipeline minutes for the billing period. The public release is still `60cf3eaf82fcbee2bd990ddb1fcf3e5da4eaeb69` on `dep-dcqu5n6k1f9s739g5ka0`. The queue, rollback, subscriptions, spending controls and editorial jobs are unchanged.

Keep 51 paths from #816–826 pending. Five new civics paths returned 404. Two existing grade pages, four news catalogs and 40 articles returned 200. All ten planned exercises and their catalog links were absent on production. The projections below assume those ten deploy together.

| Period in Jerusalem | Originals | Linked now | Missing now | Projected missing |
| --- | ---: | ---: | ---: | ---: |
| December 31 | 10 | 1 | 9 | 4 |
| Last 48 hours | 20 | 8 | 12 | 7 |
| December 24–30 | 39 | 17 | 22 | 17 |
| Entire news catalog | 123 | 30 | 93 | 83 |

The periods overlap. All 120 existing localized activity links reached worked explanations. Some stories have inline questions without a separate activity link. The counts measure availability. They give no estimate of student usage.

The four catalogs agreed on publication dates and activities for the prior week. All 39 Hebrew pages matched. Each of the 22 missing originals linked to the expected source in all four languages, covering 16 publisher hosts. Clemson and Marquette each have three gaps over two dates. The pending work would reduce Clemson to two. December 29 has eight gaps in nine stories. The Berkeley, UNCG and Clemson changes would reduce this to five, equal to the December 28 projection.

The five remaining December 29 source checks passed. For a future activity on [Colby’s film](https://kitaalef.com/en/news/colby-algae-research-film), ask learners to distinguish direct observations in a scene from the narrator’s interpretation. The [university retrospective](https://news.colby.edu/story/2026-a-year-in-videos/) links and embeds the same [film](https://www.youtube.com/watch?v=CWVQtBupNqE). The network proxy denied the metadata request with HTTP 403. Verify playback and captions before using a scene. Keep the media on its original site.

## Classroom exercise

[Clemson’s notice](https://news.clemson.edu/neil-burton-retirement/) passed the original and correction checks. It describes a goal of employing 500 students by 2020 and reports the program exceeded that threshold by the end of 2014. It does not supply term rosters. The four versions of the [December 29 report](https://kitaalef.com/en/news/clemson-internship-goal) now have a fictional school example in the tested build.

Students in grades 7–9 use two overlapping circles to decide whether a school reached 65 distinct participants. The independent check partitions the students into three disjoint groups.

| Group | Participants | Completed placements |
| --- | ---: | ---: |
| Autumn only | 30 | 30 |
| Spring only | 24 | 24 |
| Both | 8 | 16 |
| Total | 62 | 70 |

The 38 autumn and 32 spring placements leave the school three students short. Of the five summer participants, three have already attended. Two new students bring the count to 64, one below target. Tests recompute all four answers from each translation and check for distinct choices. The worked explanations were checked in print. No student records are collected.

In the local production build the four searches found the article. Filters returned noindex. The public catalogs and articles had self-canonicals, indexable directives, reciprocal language links and revisions of 2026-12-31T16:50:17.675Z. Original publication remains 2026-12-28T23:28:26.539Z, December 29 in Jerusalem. The revision leaves the article outside the 48-hour map.

## Editorial review and acceptance

In the national super-admin weekly report, editors can expand a publisher to open the affected stories, oldest first. Each entry shows the Jerusalem publication date and a link to the public Hebrew article. Unknown sources stay separate. The report reuses the existing query, omits raw evidence URLs and excludes linked stories, drafts and corrections awaiting translation review. If weekly data is unavailable the report says so.

The isolated fixture had two linked stories out of three complete originals. Keyboard testing reached the remaining Clemson story under the publisher and the day. The dashboard, CSV and twelve related routes were checked as guest, ordinary admin, teacher and national super-admin. Only the last role received national figures. The stale export returned 409. All fourteen anonymous live checks returned no private data with noindex and no-store. Authenticated production review is still open.

The new publisher link initially broke a test that expected only the day link. The revised assertion checks both. The local production build passed along with 140 focused tests and the full 2,358 tests in 240 files, using isolated PostgreSQL and a local 15-second test timeout. The combined fixture matched all 40 pending localized activities to worked answers, dates and revisions. Twenty belonged in the recent-news sitemap.
Next.js warned that the custom route count can affect performance. The build listed 1,204 header rules and eight redirects.

All eight public pages and the synthetic dashboard fit 320, 390, 430, 768 and 1440 px. The exercise passed scoped axe checks at both extremes. The 28 keyboard steps retained visible focus. All four final selectors cleared fixed navigation in the 320 × 640 touch layout. Blank answers scored zero, correct answers scored four and reset cleared the result. Visual review of each A4 print found all questions and answers together on page two. Public live browser checks used first-party reads with service workers disabled. CI tested the installed PWA separately.

## Today’s editions and January 1 leads

The ten-story daily cap was already reached. Hebrew, English, Arabic and Russian each had ten editions, with zero missing translations. All ten primary source and correction checks passed. None matched the nine current trend phrases. Among 70 feeds checked, ORT robots returned HTTP 473, Ohio State’s feed was unavailable and UBC permissions require review.

All 40 live daily articles passed full text, title, description, visible and structured KitaAlef Team credit, date, canonical, indexing directive and reciprocal language checks. RSS titles, GUIDs and dates agreed. The 40 image responses matched the watermarked files. The older Clemson articles had twelve working image references. All 68 held paths stayed outside the news maps and returned 404.

Of 34 previously held leads, ten matched a basic headline and canonical check and eleven had retrieval issues. The 38 candidates including four additions remain unpublished. Recheck dates, licensing, corrections, duplication and education relevance before choosing any January 1 stories.

- The [Exeter announcement](https://news.exeter.ac.uk/university/university-of-exeter-microbiologist-receives-mbe-in-the-new-years-honours-list/) passed the headline, timestamp and body checks. The [UK Cabinet Office list](https://www.gov.uk/government/publications/new-year-honours-list-2027) confirms Professor Neil Gow’s MBE and the fields cited. A classroom angle is to compare what the award citation establishes with what the university profile adds.
- The [Israeli conservation article](https://www.teva.org.il/news/open-land/877210) had a headline mismatch. The [UConn science story](https://today.uconn.edu/2026/12/a-bone-wrapped-in-a-microbial-mat-gives-scientists-a-glimpse-of-dino-blood/) had a timestamp mismatch. The [USC history article](https://today.usc.edu/new-years-eve-celebrates-st-silvester-4th-century-pope-whose-legend-shaped-ideas-of-church-and-state-2/) could not be retrieved.
- The [Winnipeg box score](https://wesmen.ca/sports/mens-basketball/stats/2026-27/manitoba/boxscore/1621) still supports the earlier calculation of 78–62. Retain the short-notice hold. The Rochester policy and CES pages remained reachable.

## Public inventory, search and operations

All five homepage counts matched the catalogs. There were 2,132 lessons, 7,121 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. The [acceptance inventory](https://kitaalef.com/api/editorial/progress) separately records 2,246 guides, 53,539 worked exercises, 1,034 detailed explanations, 330 tools and games, 300 calendar and institution pages and 12,148 useful non-news pages. Volume goals are met.

The [worksheet coverage response](https://kitaalef.com/api/learning/worksheet-coverage) matched 7,121 distinct worksheet sitemap URLs. Under age-matched-source-v1 all 2,520 eligible difficulty cells reached ten URLs and all 630 subject and cohort unions matched. The smallest union had ten URLs. Two rows under age review had no eligible cohort. Retain the [36 Hebrew-only gaps, 13 lesson reviews and 2,141 curriculum assessments](../content/completion/worksheet-civics-dec31-pending.json) separately. Individual print acceptance stays with the worksheet track.

The separate Hebrew-language check found four worksheets per level for Arabic at ages 5–6 and six per level for Arabic in grades 10–12. Civics in grades 5–6 and calendar study in grades 7–9 have eight per level. The pending civics release would reduce those 36 gaps to 28 if accepted. The local dashboard shows that projection because the build already contains the civics changes.

The index and all 15 child maps yielded 13,278 distinct URLs including 492 regular news and 80 recent news entries. Search Console logged nine sitemap submissions at 13:15 UTC on December 31 and one inspection at 03:19 UTC. Reported aggregate coverage was 7,262 of 13,278. The 05:55 IndexNow acknowledgments concern the earlier stream activity and catalogs. Google and Bing indexing for this revision is unconfirmed. The eight affected paths remain in the [2,604 active inspection paths](../content/completion/stream-means-dec31-live.json). Keep 253 additional unresolved URLs within existing quotas.

GA4 returned `api-disabled` at 05:23 UTC. Report and alert checks completed at 17:10 UTC. Delivery is unconfirmed. After deployment recheck the release, the 51 pending paths, exercises, prints, private reports and search receipts. The [master tracker](../content/completion/master-operations.json) retains individual reviews, physical device tests, provider comparisons, cost reconciliation and delivery checks.

The [tutor page](https://kitaalef.com/en/tutors) still invites registrations and says the board is waiting to open. The read-only aggregate query could not reach the private database. The distinct account count and whether anyone has joined remain unknown. Access settings are unchanged.
