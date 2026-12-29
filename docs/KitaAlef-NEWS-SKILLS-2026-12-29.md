# News activities by skill · 29 December 2026

Students can now find a classroom activity by the skill they want to practice in [Hebrew](https://kitaalef.com/news#news-skills), [English](https://kitaalef.com/en/news#news-skills), [Arabic](https://kitaalef.com/ar/news#news-skills) and [Russian](https://kitaalef.com/ru/news#news-skills). Each catalog groups 22 available activities, with a fictional example, a solution and direct links to the relevant sections. Search accepts the local skill name. Changes to a source edition require a fresh content match before its activity appears.

| Skill | Activities per language | Answer check |
| --- | ---: | --- |
| Percentages and budgets | 5 | Increasing 80 by 25% gives 100. A 20% cut returns the budget to 80. |
| Reading data | 4 | With one or two loans per borrower, 24 loans require between 12 and 24 borrowers. Both limits are possible. |
| Time calculations | 4 | The broadcast spans 12 minutes before midnight and 17 after. Removing a six-minute break leaves 23 minutes. |
| Checking sources | 4 | Meeting minutes establish approval. A dated visitor log or opening report can support the claim that the room opened. |
| Models and predictions | 5 | Running the devices in turn reduces peak demand from 80 W to 40 W. Both schedules use 80 Wh. |

## Release and live inventory

[PR 783](https://github.com/oraskdev/eshkol/pull/783) was regularly merged to both branches. Render deployed `920f25f25add93f5482d94a10f58bb9f7d20d53b` on `dep-dcplndvb9u1s738l2e70` at 07:19 UTC. Both branches started at `cc4db22f`, nine evidence files beyond the earlier live release `f2252956`. The worksheet changes in PR 724 remain separate. No open daily-news55 PR was found. [Live checks and unresolved paths](../content/completion/news-skills-dec29-live.json)

- The Jerusalem day had ten distinct reports at 06:40 UTC. The four feeds, regular news sitemap and 48-hour Google News sitemap agreed on ten editions per language. No translations were missing. No extra reports, standalone pages or credited exercises were added.
- Each language catalog listed 104 unique stories including all ten for today. The four catalog last modification times match the edit at 06:43:45.890 UTC. Article dates stayed intact. Checked the 40 editions for visible and structured KitaAlef Team bylines, published text, source links, dates, titles, descriptions, reciprocal language links, self-canonicals and indexing directives. Forty WebP files matched the reviewed watermarked originals byte for byte.
- All 20 skill searches, 88 activity searches and 40 story queries passed. Checked target fragments and noindex on filtered results. Verified 50 discovery pages and 15 child sitemaps covering 13,130 distinct URLs. Held and withdrawn news stayed out of the inventory.
- The five homepage totals matched 2,119 lessons, 7,081 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. The acceptance inventory counts 2,246 guides, 53,539 worked exercises, 1,034 detailed explanations, 330 tools and games, 300 calendar or institution pages and 12,095 non-news pages. The separate worksheet quality review remains with its owner.

## Browser and access checks

The production build, type check and [browser and installed PWA CI](https://github.com/oraskdev/eshkol/actions/runs/52467155930) passed. The local suite passed 2,205 tests in 203 files with the Node AsyncLocalStorage preload. Without the preload one headers test lacked that global.

At 320, 390, 430, 768 and 1440 px the live catalogs and filtered views fit the viewport. Sixteen automated scans of the main content at the two extremes found no WCAG A or AA issues in the tested rules. Each of the 20 opened examples fit a single A4 page. The 40 news editions printed successfully. At 320 × 660 two early Russian keyboard stops were obscured at the 250 ms check. All 40 tested stops were visible after loading. Three further Russian runs passed using visibility waits. Keep slow-load behavior under review.

The national dashboard now separates current, pending, outdated and absent IndexNow receipts by language. In isolated tests each state appeared once across four languages. Guest, classroom admin and teacher had no national access. The synthetic super-admin could view the five time ranges and export a report. A stale weekly date returned HTTP 409. All 14 live anonymous checks denied access. Signed-in production and physical-device checks remain open.

## December 30 leads

The existing editorial job must revalidate the Qasemi family conversation and mural sources and Beit Berl adult learning source. All three returned HTTP 200 locally. The [lead checks](../content/completion/news-skills-dec29-live.json) retain four prospects without publishing ahead.

- Elon’s journal feed confirmed the December 28 timestamp of 18:15:08 UTC. Check article timestamp eligibility and freshness before covering how undergraduates studied communication and AI.
- Utah’s page timestamp matches the proposed story on evidence for extinct mammals’ diets. The feed returned HTTP 403.
- Hawaii’s grant page and feed returned HTTP 503. Recheck availability and publication time.
- The UCF football result lacks a clear education angle. Keep it out unless a relevant primary source emerges.

Ten usable Israeli trend phrases produced no headline matches. No changes to workers, billing limits or worksheet content.

## Search and operations receipts

At 07:54 UTC the release worker verified 13,130 canonical URLs. IndexNow returned HTTP 200 for all four catalog paths at their exact revision time. The 07:55 UTC feed check still showed 40 editions and zero missing translations.

The last observed Search Console submission covered nine sitemaps on December 28 at 11:25 UTC. The December 29 inspection job at 03:28 UTC checked seven URLs and reported 7,227 of 13,130 indexed in aggregate. That inspection predates this release. Google and Bing indexing of the updated versions remains unconfirmed. Preserve the 2,414 active paths and 276 further unresolved URLs for the existing inspection workflow. All remain in the sitemap inventory.

GA4 reported api-disabled at 07:22 UTC. Comparable traffic periods remain unavailable. Growth report and alert checks completed at 07:55 UTC. External delivery remains unverified.
