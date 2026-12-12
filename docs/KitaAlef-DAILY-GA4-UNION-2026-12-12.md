# Daily traffic comparison and set overlap

## What the numbers mean

The national growth panel uses a [GA4 batch report](https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/properties/batchRunReports) for the selected period. One report counts active users across the period and the other groups users and views by property date. The comparison table reuses the consented public views for each UTC day. Local identifiers rotate daily. The two clocks and populations can differ. A missing row stays blank with a label and a measured zero remains zero. A partial date is marked at the cached fetch time. A day with small counts suppresses the period total to limit reconstruction.

The fixture returned 39 active users over a period with 49 summed daily counts. This was synthetic data. The test distinguished a zero from an absent row, suppressed a small local day, and showed an unavailable state on denied access. No individual events or IDs are requested from Google. The real property response, traffic spike attribution, comparison with Google’s client, Search Console and Bing outcomes still require authorized live evidence. No audience increase is claimed.

## New high-school mathematics lessons

[Distinct visitors](https://kitaalef.com/learn/set-union-unique-visitors) and [probability of at least one event](https://kitaalef.com/learn/set-union-probability) use movable overlaps, separate regions and an accessible result. The exercises apply [high-school probability standards S-CP.A.1 and S-CP.B.7](https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=82). [Independent computations](../tests/union-practice.test.ts) enumerate possible rosters, outcomes and intersection sizes. The 24 checked prompts increased the exercise total from 2,457 to 2,481. No credit is added for the controls or answer pages.

## Release checks

[Handoff](https://github.com/oraskdev/eshkol/pull/437) and [production](https://github.com/oraskdev/eshkol/pull/438) were regular merges. Render served `ba7d7ed5e97affcff9b0188fc42259f481d5089d` at 2026-12-12T21:20:16.531593Z. [First hosted build](https://github.com/oraskdev/eshkol/actions/runs/49024749102/job/150794530729) and [second hosted build](https://github.com/oraskdev/eshkol/actions/runs/49025896312/job/150798181451) passed. Local type checking and 1,249 tests passed after configuring the isolated test database and updating a stale test fixture.

The isolated dashboard and CSV returned 307 for a guest, 404 and 403 for an ordinary administrator, and 200 for a super-admin. Responses disabled caching and indexing. Live guest requests were denied. No live private dashboard screenshot was taken. Both public pages passed at 320, 390, 430, 768 and 1440 px, including keyboard control and reset. Automated accessibility checks covered the new activities at 390 px. Live downloads used two existing test accounts and checked account separation. Sixteen A4 pages had watermarks and correct QR links. The two previews matched their first pages and both quiz submissions succeeded.

The index and 15 child maps were checked. All child maps passed schema validation. The new canonical URLs were in the learning sitemap and allowed by robots rules. Indexing remains unconfirmed. The monitor recorded eight HTTP 502 responses from `/api/editorial/progress` between 21:18:20 and 21:20:14 UTC. The endpoint returned HTTP 200 at 21:20:32 UTC. The observations cover this endpoint only. [Machine-readable receipts](../content/completion/daily-ga4-union-live.json)

## Remaining work

The catalogue reports 2,238 guides, 2,022 lessons, 1,014 explanations, 301 tools and games, 300 calendar and institution pages, 10,474 public pages excluding news and 5,594 worksheets. 47,519 exercises remain. The worksheet automation owns print acceptance, including 1,316 cells below ten URLs. This run changed no worksheet batches.

The public RSS feed had three items, most recently at 2026-12-11T14:00:02+00:00. Source health alone cannot verify regular new publication. Render reports a 15 GB database allocation. Actual disk usage is unverified because the database disallows external queries. The run left access settings, spending safeguards and provider subscriptions intact. Production admin verification, human accessibility review, provider indexing, alert delivery and unresolved tracker items remain open.
