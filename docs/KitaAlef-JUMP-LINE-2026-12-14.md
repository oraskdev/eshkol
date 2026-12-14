# Number lines for Grades 1 and 2
14 December 2026 · Verified on a production build with isolated data · Deployment pending

## What families can use

A child predicts where the frog will land, moves one step at a time, then compares the result with the equation. A fixed scale helps children count intervals instead of counting the starting point. The eight routes cover both directions, crossing ten, reaching twenty, and jumping in fives from zero and from three. The latter shows why a sequence can end in 3 or 8 even when the jumps are five units long.

| Family hub | Lesson | New independent practice |
|---|---|---|
| `/parents/kita-alef` | `/learn/number-line-hops-to-twenty` | 12 Hebrew tasks with hints, answers and worked reasoning |
| `/parents/kita-bet` | `/learn/skip-count-by-fives-ones-digit` | 12 further tasks with hints, answers and worked reasoning |

Both lessons link to one another and to practice. Each hub links to the corresponding activity. The existing canonical lessons answer these queries, so there are no new lesson or game URLs. The [Department for Education Year 1 curriculum](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#year-1-programme-of-study) covers number lines, addition and subtraction within 20 and counting in fives. The later examples extend these ideas in the existing Grade 1–2 band. This external age reference does not change Israeli worksheet eligibility.

## Verification

GitHub had no open PRs and both branches began at `a4bcae3e99f6f64ef77b067af441d6bdf242fb54`. [Lesson change #528](https://github.com/oraskdev/eshkol/pull/528) at `13786158b54a21e57e092bf219bd8fc0141991ff` passed [public and installed app checks](https://github.com/oraskdev/eshkol/actions/runs/49269697575/job/151584471122). Handoff merge `e7d413f3c66a8d8c06dfd105b2431fe69ad6858d`.

| Area | Result |
|---|---|
| Build and answers | Next production build, TypeScript and 1,445 tests passed. Independent calculations in tests/primary-practice.test.ts cover both sets. No worked explanations in anonymous lesson HTML. |
| Interaction | 40 route completions at 320, 390, 430, 768 and 1440 px. Checked each position, arc count, live region text, final equation, undo, reset, keyboard and button size. Ten practice journeys opened 120 hints. No overflow or scoped axe violations. Offline edition also passed all eight routes at each width. |
| Discovery | All five homepage counters matched the isolated inventory of 1,743 lessons, 5,182 worksheets, 251 magazine entries, 400 coloring pages and 32 games. Verified index, 15 children, both lesson pages and hubs, self-canonicals, HTML metadata, robots and links. The release adds recurring URL checks and tests the 14 December revision date for all four paths across builds. |
| Print | Two eight-page signed PDFs. Checked all 24 prompts, answers and explanations, 16 watermarks, 16 QR destinations and both first-page previews. Owner 200, guest 401 and unrelated account 403. The live controls on the older release had two pages apiece and passed all four watermark and QR checks. |
| National reporting | Local growth page and export returned 307/307 for guests, 404/403 for ordinary admins and 200/200 for national admins. Private no-store responses. Synthetic Google and Bing data passed comparisons at five widths and stayed out of other roles. Two isolated job cycles produced daily and weekly reports and one threshold alert without duplication. Live delivery is unverified. |

## Deployment and site inventory

At 2026-12-14T10:47:18.801Z the public release was `63c26ee93e4a2a3fd12abeda298bddc5e61b3f3c`, Render deployment `dep-dcf80md9el5s73a2nc1g`. Later build `dep-dcfbmq0u01pc73b65se0` failed because the workspace ran out of build pipeline minutes. Preserve the existing queue and rollback. No spending or worker changes.

The homepage still showed 25 games. All 31 distinct catalog destinations were canonical and indexable. The other four counters matched 2,030 lessons, 5,624 worksheets, 2,249 magazine entries and 400 coloring pages. The live sitemap index, 14 content maps and languages map passed schema checks. The two lesson URLs returned 200 with matching canonicals and metadata but lacked both new sections and revision dates. The two grade hubs returned 404.

The public acceptance totals include 2,238 reviewed guides, 1,025 detailed explanations, 301 tools and games, 300 calendar or institution pages and 10,512 distinct useful pages excluding news. Only 2,989 of 50,000 worked exercises qualify. The remaining gap is 47,011. The two practice files now contain 564 tasks across 47 lessons absent from the serving commit, including this run's 24. Credit zero pending deployment and live checks. The separate worksheet track has 1,244 of 2,548 eligible difficulty cells satisfied, with 1,304 below ten and 355 empty.

## Reporting and follow-up

On 14 December the production runner logged 150 inspections and 81 URLs sent to IndexNow at 01:28 UTC, followed by Search Console sitemap submission at 06:30 UTC. These are aggregate operations. There is no URL-specific receipt or evidence of Google or Bing indexing for the changes. The supplied service account authenticated but received 403 for GA4 and both Search Console properties for 7–13 December. Confirm Viewer access on the correct GA4 property and read access on the correct Search Console property. Check the deployed identity separately before comparing sessions and Web impressions over matching dates. At 09:50 UTC the news runner had 23 topical candidates, all held, with 16 exhausted and seven in draft. Review fresh source evidence before retrying. None count as published.

Follow [the SEO release rules](../AGENTS.md) when Render capacity returns. Confirm the serving commit includes the merge, run the discovery check below, test all routes and protected prints, and verify actual provider receipts through the existing jobs. Check indexing independently.

```sh
node tests/browser/discovery.mjs /learn/number-line-hops-to-twenty /learn/skip-count-by-fives-ones-digit /parents/kita-alef /parents/kita-bet
```

## Earlier URLs still returning 404

This run rechecked all 80 outstanding URLs. Keep them pending across releases and leave worksheet publication to its existing worker.

- `/worksheets/layered-cube-exhibit`
- `/worksheets/picnic-drink-station`
- `/worksheets/missing-box-height`
- `/worksheets/aquarium-fill-line`
- `/worksheets/stairs-of-unit-blocks`
- `/worksheets/orchard-crate-packing`
- `/worksheets/kiln-clay-cutting`
- `/worksheets/garden-drip-test`
- `/worksheets/packing-same-volume`
- `/worksheets/rain-barrel-transfer`
- `/worksheets/studio-light-pairs`
- `/worksheets/library-display-draw`
- `/worksheets/rover-distance-draw`
- `/worksheets/garden-seed-trays`
- `/worksheets/paired-spinner-sums`
- `/worksheets/relay-order-lottery`
- `/worksheets/museum-audio-choices`
- `/worksheets/tile-bag-protocol`
- `/worksheets/fairness-of-two-wheels`
- `/worksheets/weather-station-simulation`
- `/worksheets/grid-harbour-beacons`
- `/worksheets/grid-orchard-fence`
- `/worksheets/grid-lake-fold`
- `/worksheets/grid-park-inset`
- `/worksheets/grid-river-crossing`
- `/worksheets/grid-picnic-plots`
- `/worksheets/grid-bike-meeting`
- `/worksheets/grid-festival-shift`
- `/worksheets/grid-trail-scale`
- `/worksheets/grid-market-detour`
- `/worksheets/time-museum-buses`
- `/worksheets/time-theatre-reset`
- `/worksheets/time-oven-batches`
- `/worksheets/time-relay-clock`
- `/worksheets/time-studio-overlap`
- `/worksheets/time-water-turns`
- `/worksheets/time-library-desk`
- `/worksheets/time-ferry-connection`
- `/worksheets/time-mobile-library`
- `/worksheets/time-clock-repair`
- `/worksheets/mean-reading-club`
- `/worksheets/mean-seed-trays`
- `/worksheets/mean-missing-walk`
- `/worksheets/mean-relay-jumps`
- `/worksheets/mean-scale-check`
- `/worksheets/mean-archive-boxes`
- `/worksheets/mean-choir-groups`
- `/worksheets/mean-weather-log`
- `/worksheets/mean-parcel-edit`
- `/worksheets/mean-courtyard`
- `/worksheets/calendar-library`
- `/worksheets/calendar-art`
- `/worksheets/calendar-bridges`
- `/worksheets/calendar-garden`
- `/worksheets/calendar-post`
- `/worksheets/calendar-clubs`
- `/worksheets/calendar-parcels`
- `/worksheets/calendar-camp`
- `/worksheets/calendar-bus`
- `/worksheets/calendar-theatre`
- `/learn/reading-school-timetables`
- `/learn/mean-from-data-tables`
- `/learn/days-between-dates`
- `/parents/mishpahton`
- `/parents/gan-prati`
- `/parents/gan-trom-trom-hova`
- `/parents/gan-trom-hova`
- `/parents/gan-hova`
- `/parents/kita-alef`
- `/parents/kita-bet`
- `/parents/kita-gimel`
- `/stock-market-for-kids`
- `/stock-market-for-kids/charts`
- `/ar/stock-market-for-kids`
- `/ar/stock-market-for-kids/charts`
- `/en/stock-market-for-kids`
- `/en/stock-market-for-kids/charts`
- `/ru/stock-market-for-kids`
- `/ru/stock-market-for-kids/charts`
- `/games/ten-bus`
