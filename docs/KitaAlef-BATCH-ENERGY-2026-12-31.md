# How batch size changes energy use

December 31, 2026 · 2026-12-31T18:08:54+00:00 · [PR #827](https://github.com/oraskdev/eshkol/pull/827) · [Evidence, counts and pending paths](../content/completion/batch-energy-dec31-pending.json) · [Browser and installed PWA run](https://github.com/oraskdev/eshkol/actions/runs/53011489191)

## Release

The production and handoff branches began at `242a59e3`. The only open PR was [worksheet road safety #724](https://github.com/oraskdev/eshkol/pull/724). No daily-news55 change was pending. Both branches received the tested change by regular merge `96c75ecca7aeb5cef594dc7004e52b21d7c2e49a`. Render canceled `dep-dcr9jptbedkc73bhe250` because the workspace ran out of build pipeline minutes for the billing period. Production remains on `60cf3eaf82fcbee2bd990ddb1fcf3e5da4eaeb69` from `dep-dcqu5n6k1f9s739g5ka0`.

The [previous handoff](KitaAlef-INTERN-COUNT-2026-12-31.md) remains open. Carry forward 55 paths from #816–827. Five new civics URLs returned 404. Two grade pages, four catalogs and 44 article URLs returned 200. All eleven pending activities and their catalog links were absent on the live site. Their local checks give no additional live credit. The existing workers, Render queue, rollback options, subscriptions and spending controls stayed unchanged.

## Reading the gaps

The public catalogs matched on all four languages. We checked each of the 120 live activity links for a matching anchor and worked explanations. A story may have an inline classroom question and still lack a linked activity. The figures measure content availability. They give no estimate of readership or student participation.

| Jerusalem period | Originals | Linked now | Missing now | Missing if all pending activities deploy |
| --- | ---: | ---: | ---: | ---: |
| December 31 | 10 | 1 | 9 | 4 |
| Last 48 hours | 20 | 8 | 12 | 7 |
| December 24–30 | 39 | 17 | 22 | 16 |
| Entire catalog | 123 | 30 | 93 | 82 |

The periods overlap. December 29 has eight gaps in nine originals. The pending Berkeley, UNCG, Clemson and WashU exercises would leave four. December 28 would have five after Boise and Exeter. Recheck the [Marquette series](https://today.marquette.edu/2026/12/marquette-to-honor-dr-martin-luther-king-jr-with-lecture-series-throughout-january/) before January. One useful follow-up would ask students to compare attendance records with evidence of what a library project achieved.

The national super-admin report now shows the number of complete stories per publisher alongside each weekly gap. Its seven complete Jerusalem days exclude today. A story counts once after all four editions pass the existing checks. The denominator includes linked stories from the same reviewed host. An unmatched source has no denominator. Grouping uses the existing query and excludes drafts, corrections awaiting review and raw evidence URLs.

We checked all 156 public article editions for December 24–30 against the primary links in their notices. The 39 stories span 22 hosts. Sixteen have at least one gap. Marquette and Clemson each have three gaps in four stories, Berkeley and Exeter each have two in three, and WashU has one in one. These are public comparisons. The private panel was exercised with synthetic records only. All 22 stories without a linked activity passed the primary source text and correction checks.

## Exercise and answers

[Washington University in St. Louis](https://source.washu.edu/2026/12/wang-receives-early-career-award/) confirms a five-year grant of $875,000. Improving energy efficiency is an aim of the research. The [December 29 article](https://kitaalef.com/en/news/washu-light-magnetism) asks how readers could compare systems fairly. Its four local versions now include an interactive exercise for grades 8–10 with fictional figures. Both systems process identical images to the same quality. Each starts once per batch.

| Images | A uses 12 J to start and 5 J per image | B uses 42 J to start and 2 J per image |
| ---: | ---: | ---: |
| 6 | 42 J | 54 J |
| 10 | 62 J | 62 J |
| 18 | 102 J | 78 J |

B needs 30 extra joules to start and saves three joules per image. Ten images offset the startup difference. At 18 images, B saves 24 joules. Tests extracted the values from each language, checked all batch sizes from 1 through 18 for a unique tie and compared the four answers with the printed explanations and distinct choices. The activity collects no learner records.

The local catalogs, search results and article links matched in Hebrew, English, Arabic and Russian. The eight canonicals were indexable with reciprocal language links. Filtered searches used noindex. The local article and catalog revisions were 2026-12-31T17:47:04.558Z. The article retains its original publication time of 2026-12-29T00:12:23.645Z and stays outside the rolling map. All 44 pending localized activities passed the combined local check for links, answers, dates and sitemap revisions. Twenty belonged in the rolling map.

## Verification

- The Next.js production build and TypeScript checks passed. Next.js warned about the potential performance impact of 1,204 header rules and eight redirects. The focused run passed 130 tests across 12 files. The full suite passed 2,363 tests in 241 files using isolated PostgreSQL and a local 15-second test timeout.
- Local and public browser checks covered 320, 390, 430, 768 and 1440 px. Public checks used first-party reads with service workers disabled. CI covered the installed PWA. The local exercise passed scoped accessibility checks at both width extremes. All 28 keyboard steps retained visible focus. Each final selector cleared the fixed navigation on a 320 × 640 touch screen. Blank responses scored zero, correct responses scored four and reset cleared the result. Questions and worked answers fit together on page two of all four A4 printouts.
- In the isolated dashboard, one of two eligible Clemson reports lacked an activity. The publisher group, date, link and translated activity examples matched. The guest, teacher and ordinary admin could not read national figures. The national super-admin could access the dashboard and CSV. Tests included twelve related routes, five date intervals and a stale export returning 409. All fourteen live anonymous checks withheld data and returned noindex and no-store. Authenticated production review remains open.

## Daily news and next-day leads

The December 31 cap is full. Ten distinct reports were live, ten per language and zero missing translations. All 40 articles passed text, title, description, visible and structured KitaAlef Team bylines, date, canonical, indexing directives, reciprocal languages and watermarked image checks. RSS titles, identifiers and dates agreed. The four earlier WashU articles and twelve image references passed. All 68 held URLs returned 404 outside the news maps.

All ten daily source and correction checks passed. None matched the nine measured trend phrases. Among 70 feeds, ORT robots returned HTTP 473, Ohio State was unavailable and UBC permissions need review. Of 38 carried leads, eleven matched the basic headline and canonical check and twelve had retrieval issues. Six stronger candidates passed a separate notice and saved paragraph comparison. All 42 leads remain unpublished pending January 1 review of freshness, corrections, licensing, duplication and relevance.

- The [Colby retrospective](https://news.colby.edu/story/2026-scholarship-highlights/) links a [September museum accessibility project](https://news.colby.edu/story/experiencing-art-through-language_using-ai/) and an [April computer vision course](https://news.colby.edu/story/pushing-computer-vision-into-real-world-problem-solving/). Both dates and titles matched their original pages. A classroom task could compare the descriptions of an artwork that would help a listener locate objects with those that express an interpretation. Credit the earlier dates and leave artworks on the source site.
- The [UK honours list](https://www.gov.uk/government/publications/new-year-honours-list-2027) again supported [Exeter’s announcement](https://news.exeter.ac.uk/university/university-of-exeter-microbiologist-receives-mbe-in-the-new-years-honours-list/). Recheck the date and availability of each lead. The Winnipeg schedule and scores still support 78–62. The short notice remains on hold.
- Four new leads are held. The [Israel Internet Association statement](https://www.isoc.org.il/research/isoc-positions/digital-identity-strategy-response) had a timestamp mismatch. The [Braude retirement notice](https://w3.braude.ac.il/news/porshim-2026/) and Haifa hiring post lacked required article markup. The [Johns Hopkins item](https://education.jhu.edu/hub_news/school-of-education-dean-christopher-morphew/) was unavailable. Verify the original appointment date before considering it. Exclude recruitment listings and routine personal profiles.

## Discovery and operations

All five homepage counts matched the catalogs. There were 2,132 lessons, 7,121 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. The [accepted inventory](https://kitaalef.com/api/editorial/progress) separately reports 2,246 guides, 53,539 worked exercises, 1,034 detailed explanations, 330 tools and games, 300 calendar and institution pages and 12,148 useful non-news pages. The public rolling count of healthy education feeds fell from 102 to 101 during verification. Its 48-hour window and source registry differ from the separate 70-feed check. All numerical targets are met. Individual quality reviews continue.

The [coverage API](https://kitaalef.com/api/learning/worksheet-coverage) matched 7,121 distinct worksheet sitemap URLs. All 2,520 eligible difficulty groups had at least ten under age-matched-source-v1. The 630 unique URL unions matched, with a minimum of ten. Two rows remain under age review. Keep the [36 Hebrew-only gaps, 13 lesson reviews and 2,141 curriculum assessments](../content/completion/worksheet-civics-dec31-pending.json) separate. Local Hebrew gaps would drop to 28 after civics acceptance. Print acceptance remains with the worksheet track.

The live index and all 15 child maps yielded 13,278 unique URLs, 492 regular news and 80 recent news entries. Discovery checks included 48 news paths. Search Console recorded nine sitemap submissions at 13:15 UTC and one inspection at 03:19 UTC. Aggregate coverage was 7,262 of 13,278. The 05:55 IndexNow receipt covers the earlier stream exercise and catalogs. The eight changed paths match the local IndexNow revision rules. No submission or individual Google or Bing indexing result was confirmed for this revision. Carry forward [2,604 inspection paths and 253 other unresolved URLs](../content/completion/stream-means-dec31-live.json) within existing quotas.

GA4 returned `api-disabled` at 05:23 UTC. Report and alert checks completed at 18:05 UTC. Delivery remains unconfirmed. After deployment verify all 55 paths, activity behavior, print output, restricted reports, sitemap changes and actual provider receipts. The [master tracker](../content/completion/master-operations.json) retains outstanding physical-device tests, content review, provider comparisons, delivery checks and cost reconciliation.
