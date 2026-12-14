# Homepage counts and Google reports

[Change](https://github.com/oraskdev/eshkol/pull/524) · [Browser and installed app checks](https://github.com/oraskdev/eshkol/actions/runs/49247499826/job/151508985846)

## What is live

At 2026-12-14T08:40:25.356355+00:00 the public release was `63c26ee93e4a2a3fd12abeda298bddc5e61b3f3c`. The [homepage](https://kitaalef.com/), the [games directory](https://kitaalef.com/games) and the [progress API](https://kitaalef.com/api/editorial/progress) had different definitions for some totals.

| Homepage category | Displayed | Public inventory | Finding |
|---|---:|---:|---|
| Games | 25 | 31 | The homepage used a separate classroom registry. All 29 puzzles and both playable activities returned 200 with distinct canonical URLs in the sitemaps. |
| Lessons | 2,030 | 2,030 | Three additional lesson slugs await deployment. Extra practice within an existing lesson does not add a page. |
| Worksheets | 5,624 | 5,624 | The worksheet track has 60 more slugs in the branch. Their live checks remain outstanding. |
| Magazine guides | 2,249 | 2,249 | The magazine sitemap and publication count agree. The acceptance tracker counts 2,238 reviewed editions. |
| Coloring pages | 400 | 400 | The coloring inventory is unchanged. |

The five homepage counters now link to the corresponding public libraries. The game directory, count and progress report use one list. The homepage only includes published magazine and news items whose publication time has arrived. In an isolated database, drafts and items with future or missing dates stayed hidden. When a scheduled guide became eligible, the count rose by one on reload. No additional content is credited for these changes.

## How to compare the numbers

1. Open the national growth dashboard and set both date endpoints to the dates in Google. The 28-day shortcut includes today. For a comparison of complete dates, select a range ending at least three days ago.
2. In GA4, check the property, time zone and metric. Sessions measure visits. Active users and page views are separate measurements. The dashboard requests sessions for the period directly. It does not add daily audience counts. Privacy suppression still applies.
3. In Search Console, choose the same property and Web search and remove page, query, device and country filters. The new summary requests the property total for the selected dates, including preliminary observations. Daily cutoffs use Pacific time. The separate detailed report retains its 28-day finalized window ending three days ago.
4. The local view and visitor estimates count consenting public visitors. The national summary excludes days below the privacy threshold. These totals have a different scope from GA4. A missing provider reading stays unavailable. Local and Bing numbers never stand in for Google.

## Checks and remaining work

The production build, TypeScript, 1,438 tests and the browser workflow passed. Browser checks at 320, 390, 430, 768 and 1440 pixels exercised the homepage and Google panels with isolated data. Changing dates changed the requested Google totals. A small audience suppressed the sensitive aggregate. Guest, classroom and national growth page/export responses were 307/307, 404/403 and 200/200 respectively. The live anonymous growth, visitor, export and search checks all redirected. The sitemap index, 14 core maps and language map passed validation. Search indexing is a separate outcome.

Build minutes were exhausted on Render. After deployment, recheck all five counters, public links and authenticated provider totals. Confirm Google permissions with successful report responses before claiming parity. Keep the existing deployment queue and rollback intact.
