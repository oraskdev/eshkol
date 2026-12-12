# Google inspection results by site section and two-way tables

## Reading the new dashboard

Open the national growth dashboard, expand the inspection breakdown and choose a section with an unconfirmed result. Each issue has a measured count and a suggested check. For example, an inspection error calls for a different response than a page Google crawled but did not index. The dashboard separates pages with no inspection record. A suggestion does not establish that anyone has already taken the action.

The existing worker records a small histogram while processing each unique sitemap URL. This adds no provider requests, database tables or background jobs. The dashboard checks each histogram against the section totals and checks the combined states against the site totals. Missing, legacy or inconsistent detail stays unavailable. Snapshot dates describe the rollup, and individual inspections can be older.

An isolated test used different issues in two sections, including an error, a crawled page status and pending inspections. The browser displayed the correct breakdown for each. Tests also covered duplicate URLs, malformed counts, missing section detail and conflicting totals. The guest received redirects, the ordinary administrator received 404 for the dashboard and 403 for CSV, and the super-admin received 200 for both. Live guest access redirected. Live privileged display and the next provider-backed snapshot still require verification. No quota override or forced crawl was used.

## Published lessons

* [Choosing the denominator](https://kitaalef.com/learn/two-way-table-denominator) changes the reference group while keeping the joint count fixed.
* [Testing independence](https://kitaalef.com/learn/table-event-independence) lets students move circles between cards, preserve both margins and check conditional probabilities.

Both Hebrew lessons target grades 10–12 and follow [S-CP.A.2–4 on page 82](https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=82). The activities use invented examples. [Independent answer checks](../tests/frequency-practice.test.ts) cover two quizzes and all 24 worked tasks. Only the tasks increase the exercise count.

## Verification

The [handoff](https://github.com/oraskdev/eshkol/pull/440) and [production](https://github.com/oraskdev/eshkol/pull/441) merges passed their [first](https://github.com/oraskdev/eshkol/actions/runs/49030520735/job/150813153884) and [second](https://github.com/oraskdev/eshkol/actions/runs/49032219036/job/150818648175) hosted builds and browser journeys. Render served `6e6e75076a1095b091269540edca9b344ad79744` at 2026-12-12T22:22:43.297744Z. The progress endpoint returned HTTP 502 in seven polls from 22:20:56 through 22:22:33 UTC, followed by HTTP 200 at 22:22:51 UTC. Local TypeScript and 1,252 tests passed.

The public activities and isolated dashboard fit at 320, 390, 430, 768 and 1440 px. Both live activities passed keyboard and reset checks and automated accessibility checks at 390 px. Both quizzes succeeded. The signed original checks included guest and second-account denial, first-page preview comparison, text checks and successful QR decoding on all 16 watermarked A4 pages. The sitemap index, fourteen content maps and language map passed schema validation. Both public canonicals were in the learning sitemap and permitted by robots rules. Their indexing and visitor impact are unknown.

## Open work

Acceptance counts at 2026-12-12T22:23:49.898Z were 2,238 guides, 2,024 lessons, 1,016 explanations, 301 tools and games, 300 calendar and institution pages, 10,476 public pages excluding news and 2,505 worked exercises. Another 47,495 exercises are needed. The worksheet track owns the remaining 1,316 eligible cells below ten catalogue URLs and print acceptance.

The RSS feed had 3 items, most recently at 2026-12-11T14:00:02+00:00. This does not verify sustained operation. GA4 reporting, Bing indexing, alert delivery, manual accessibility review and other open tracker requirements remain outstanding. [Machine-readable evidence](../content/completion/two-way-inspection-live.json)
