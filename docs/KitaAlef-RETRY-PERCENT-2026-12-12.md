# Public page recovery and percentage lessons

## Returning visitors

An active KitaAlef service worker offers a manual retry after HTTP 502, 503 or 504 on direct document visits to the homepage and public lesson slugs. The response retains the original status and Retry-After when present. It contains a short Hebrew percentage challenge and solution with no external resources. Retrying preserves the path and query. The fallback does not store the address or error page, send analytics or repeatedly contact the server. Admin, classroom, login, API and signed file routes are outside this feature.

Visitors arriving before service worker activation can still encounter a gateway error. The change does not prevent deployment downtime. The automated monitor observed nine HTTP 502 responses on the public progress endpoint from 23:20:48 through 23:22:58 UTC, followed by HTTP 200 at 23:23:17 UTC. These checks do not measure lost visitors.

## New lessons for grades 7–9

* [Percent error](https://kitaalef.com/learn/percent-error-reference) compares estimates above and below a 200 metre reference, distinguishes the magnitude of the error from its direction and explains a zero denominator.
* [Time available](https://kitaalef.com/learn/uptime-percent) uses a one-hour observation window. Tasks cover overlaps, interruptions crossing the observation boundary, unequal observation lengths and the limits of sampling.

The lessons use original examples following [7.RP.A.3 on page 48](https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=48). [Answer tests](../tests/percent-lab.test.ts) independently enumerate tolerance limits, count available minutes, and check all 24 worked exercises and both quizzes. The recovery challenge, interactive controls and answer pages receive no additional exercise credit.

## Release evidence

[Handoff](https://github.com/oraskdev/eshkol/pull/443) and [production](https://github.com/oraskdev/eshkol/pull/444) used regular merges. Both hosted build and browser suites passed ([handoff job](https://github.com/oraskdev/eshkol/actions/runs/49036413683/job/150832220231), [production job](https://github.com/oraskdev/eshkol/actions/runs/49038069522/job/150837572873)). The local type check and 1,257 tests passed. Render reported `44a4dcdd1eece189dd758ceeae1ae4ccdb2b069a` live at 2026-12-12T23:23:12.206493Z.

The service worker downloaded from production matched the tested bytes. Live Chromium verified registration, controlled navigation, offline fallback and recovery after reconnecting. An isolated origin serving those bytes simulated each gateway status and checked manual keyboard retry, cache contents and unrelated routes. No production fault was induced.

Live lesson activities, isolated recovery and the isolated dashboard were tested at 320, 390, 430, 768 and 1440 px. Both lesson activities passed keyboard and reset checks and automated accessibility checks at 390 px. Both live quizzes passed. Two signed downloads were checked for guest and second-account denial, preview agreement and all 16 watermarked A4 pages with decoded QR footers. The sitemap index, 14 content maps and language map passed validation. Both canonical URLs were in the learning sitemap and permitted by robots rules. Search indexing and traffic impact remain unverified.

The isolated dashboard and export returned 307 for guests, 404 and 403 for an ordinary admin, and 200 for a national admin. Live guest access redirected. Signed-in production admin verification, Google Analytics reporting, Bing indexing, sustained news publishing and alert delivery remain open.

## Acceptance counts

At 2026-12-12T23:23:58.078Z the acceptance counts were 2,238 guides, 2,026 lessons, 1,018 explanations, 301 tools and games, 300 calendar and institution pages, 10,478 public pages excluding news and 2,529 worked exercises. Another 47,471 exercises are needed. The worksheet automation owns the 1,316 eligible cells below ten catalogue URLs and print acceptance. The RSS feed contained 3 entries with the latest at 2026-12-11T14:00:02+00:00. [Receipts](../content/completion/retry-percent-live.json)
