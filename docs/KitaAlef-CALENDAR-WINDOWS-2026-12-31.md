# Hebrew calendar practice for grades 7–9 and live worksheet coverage

December 31, 2026 · 2026-12-31T19:39:26+00:00 · [PR #829](https://github.com/oraskdev/eshkol/pull/829) · [Browser and installed PWA run](https://github.com/oraskdev/eshkol/actions/runs/53024337301) · [Evidence and URL lists](../content/completion/worksheet-calendar-dec31-pending.json)

## Release

Both branches started at 4cd35bd0. A regular merge brought 48802ecd85218b1f54fec9d21dfc3d1d7d2025b5 to the Render production branch and kitaalef-v2-handoff. Render canceled dep-dcraublbedkc73bjal00 because the workspace had exhausted the billing period's build pipeline minutes. Public progress still reports 60cf3eaf82fcbee2bd990ddb1fcf3e5da4eaeb69, served by dep-dcqu5n6k1f9s739g5ka0. Count no new worksheet, lesson or collection as live. No retry, queue, budget, worker, subscription or rollback changes were made.

[Road safety #724](https://github.com/oraskdev/eshkol/pull/724) remains unmergeable. Its seven worksheet and three lesson URLs are excluded. The existing grade 6 road safety filter and each named level still return ten distinct worksheets. Keep that PR separate.

## Independent live counts

The [coverage API](https://kitaalef.com/api/learning/worksheet-coverage) matched the [worksheet sitemap](https://kitaalef.com/sitemaps/worksheets.xml) on 7,121 standalone URLs. Its 7,292 entries include collections. Of the standalone URLs, 7,109 contribute to one or more eligible subject and age pairs. The denominator uses only age-matched-source-v1 and the 630 eligible pairs from 17 exact age bands. Each pair has four named levels. We compared the set of unique URLs at all levels with the union of the four sets for every pair.

| Live test | Passed | Exactly ten | Minimum |
| --- | ---: | ---: | ---: |
| Eligible difficulty groups | 2,520 of 2,520 | 1,055 | 10 |
| All-level unions | 630 of 630 | 119 | 10 |
| Same-age lesson and distinct level prompts | 2,520 of 2,520 | 1,197 | 10 |
| Same-age lesson unions | 630 of 630 | 224 | 10 |

The stricter check uses static worksheets with complete solutions and an age-matched linked lesson. It excludes generic preschool matches and compares normalized prompts at each level. The 6,619 static worksheet records match the existing print manifest for 13,238 pages. A manifest match and automated checks on 25,965 tasks cannot establish individual pedagogical approval of every task. Two age-held records and 13 worksheet-to-lesson links require review, including six links with no age overlap. The [curriculum assessment list](../content/completion/worksheet-eligible-status.json) keeps 2,141 unsupported pairs separate.

Live filtered HTML matched all 119 unions at the minimum and all 50 extra language and age checks. These searches point to the unfiltered catalog and carry noindex. Count each URL once within its group. The following language review measures Hebrew instructions separately.

| Eligible subject | Hebrew papers per level | Groups under ten |
| --- | ---: | ---: |
| Arabic, ages 5–6 | 4 | 4 |
| Civics, grades 5–6 | 8 | 8 |
| Calendar, grades 7–9 | 8 | 12 |
| Arabic, grades 10–12 | 6 | 12 |

This gives 36 groups across nine pairs. Requiring a same-age lesson too adds four grade 3 measurement and time groups. The [pending civics work](KitaAlef-CIVICS-2026-12-31.md) and both calendar papers would leave 16 Hebrew-only groups if deployed and accepted.

## One subject and cohort

The ten existing calendar worksheets for each grade include eight Hebrew and two Russian titles. All ten had indexable canonical HTML, matching structured level and subject data, four stage anchors, title search results, links in both directions with a lesson, and watermarked previews matching the print manifest. The ten preview QR codes decoded to the corresponding canonical URLs.

The two new Hebrew papers use [Mishneh Torah, Sanctification of the New Month 6](https://www.sefaria.org/Mishneh_Torah,_Sanctification_of_the_New_Month.6), sections 4, 10 and 11. The source establishes the 12 and 13 month lengths and leap years 3, 6, 8, 11, 14, 17 and 19. The archive and journal tasks are original. An independent check extracted the leap positions from the source and enumerated all candidate years.

- **Archive dividers** cover years 16, 17, 18, 19, 1 and 2. Students mark the leap years, count 74 months two ways, and order five packs of 15. Moving the start to year 17 replaces year 16 with year 3. The 75 dividers now fit exactly.
- **Undated journals** use the observed sequence 13, 12, 12, 13, 12, 13. The first two clues leave five possible starts. The third leaves 3, 8 and 19. Only the final clue selects 3. A final count of 12 would have left 8 and 19.
- **Lesson and collections** include a worked sliding-window example and a question with 37 months across years 18, 19 and 1. Grade 7 needs 26 pages including a cover. Grade 8 compares 38 months with 37. Grade 9 finds two different five-year intervals with 62 months.

## Print, access and accessibility

The production build passed with warnings about routing volume and dynamic filesystem tracing. The isolated database contained 6,623 worksheets and 2,256 eligible groups. Its counts apply only to that fixture. All 15 selected filters showed 12 URLs including the new pair. Each new Hebrew grade collection linked ten Hebrew papers. Local discovery checked nine paths and all 15 child maps with the revision 2026-12-31T19:18:33.774Z. The test suite passed 2,370 tests in 243 files, including 25 focused checks. GitHub's browser workflow passed.

Each new PDF had four graded tasks on page one and worked solutions on page two. We visually inspected all four pages. Using the local signed-download flow, we retrieved the two originals and rebuilt copies of all ten existing papers. Each signed link returned 200 to the owner, 403 to a different account and 401 to a guest. All 24 QR footers and 12 first-page previews pointed to their respective canonical pages. The ten rebuilt previews matched the live bytes. The live guest action and direct download both returned 401 for the holiday interval paper. Signed production downloads require a signed-in test session and remain open.

All nine local pages fit at 320, 390, 430, 768 and 1440 px. We also checked all ten existing live pages at 320 and 1440 px, including left-to-right Russian pages. Automated checks found no violations in the tested main regions. Computed contrast across 44 local and 180 live review items was at least 5.46 to 1. Keyboard preview, retry, focus return and the save gate worked on the sample local and live detail pages. Installed Chromium opened the selected stage and showed the sign-in dialog on each site.

## Search and handoff

All 15 child maps contained 13,278 distinct public URLs. The live discovery check covered 69 paths. Five homepage counts matched the catalogs at 2,132 lessons, 7,121 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games.

Search Console recorded nine sitemap submissions at 13:15 UTC and one inspection at 03:19 UTC. Aggregate indexed coverage was 7,262 of 13,278. The 05:55 UTC IndexNow receipt covers the earlier stream exercise and news catalogs. The calendar revision passed offline checks for six grade paths and one lesson, with two new standalone URLs for discovery. No calendar submission or Google or Bing indexing result was confirmed. Preserve [2,604 inspection paths and 253 additional unresolved URLs](../content/completion/worksheet-civics-dec31-pending.json) and inspect the six new paths once live within existing quotas.

After merge, 11 new civics and calendar paths returned 404 and five parent pages retained their earlier revisions. All [52 pending news paths](KitaAlef-SURVEY-BOUNDS-2026-12-31.md) also served the older versions. After the next successful deployment, verify the release, all 68 paths, public and Hebrew counts, search, all maps, filters, installed PWA, signed originals, previews, QR footers and actual provider receipts. Retain the existing independent jobs.
