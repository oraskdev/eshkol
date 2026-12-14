# Near doubles and equal sums for Grades 1 and 2
14 December 2026 · Verified on a production build with isolated data · Deployment pending

## What families can use

Children can work out seven plus eight by adjusting a double, then check equal sums even when the numbers on the two sides are different. The first activity starts with a double and asks whether to add one, subtract one or leave the total alone. The second asks for the missing part of a sum, including cases where the missing part is zero or ten. Two rows of shapes show the result on the same scale. A wrong choice gives a direction to try next. Nothing is sent to a tracking service by the activity.

| Family hub | Lesson | New independent practice |
|---|---|---|
| `/parents/kita-alef` | `/learn/near-doubles-add-one` | 12 Hebrew tasks with hints, answers and worked reasoning |
| `/parents/kita-bet` | `/learn/equals-sign-both-sides` | 12 further tasks with hints, answers and worked reasoning |

Both lessons link to one another and to practice. Each hub links to the corresponding activity. The existing canonical lessons answer these queries, so there are no new lesson or game URLs. The [Department for Education Year 1 curriculum](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#year-1-programme-of-study) covers number bonds, addition and subtraction within 20, visual representations and missing numbers. The later examples extend these ideas in the existing Grade 1–2 band. This external age reference does not change Israeli worksheet eligibility.

## Verification

GitHub had no open PRs and both branches began at `5e5a7b537547acb1a9a6e9e35779b705fafbce5c`. [Lesson change #530](https://github.com/oraskdev/eshkol/pull/530) at `cc12c1dd18103ca1f9d4138a5e4795328e629e13` passed [public and installed app checks](https://github.com/oraskdev/eshkol/actions/runs/49279668112/job/151618898592). Handoff merge `c5d505ec9beba9c64faa28f891b6ad4561c48bdc`.

| Area | Result |
|---|---|
| Build and answers | Next production build, TypeScript and 1,447 tests passed. The first run overlapped the build and triggered the image storage low-space guard. Removed local generated source maps and repeated the suite without changing the guard. Disabled the local build cache for disk space. Independent calculations in tests/primary-practice.test.ts cover both sets. No worked explanations in anonymous lesson HTML. |
| Interaction | 60 round completions at 320, 390, 430, 768 and 1440 px. Checked equal strip lengths, wrong answers and corrective feedback, final totals, keyboard focus, reset and button size. Ten practice journeys opened 120 hints. No overflow or scoped axe violations. Offline edition also passed all twelve rounds at each width. |
| Discovery | All five homepage counters matched the isolated inventory of 1,743 lessons, 5,182 worksheets, 251 magazine entries, 400 coloring pages and 32 games. Verified the sitemap index, 15 child sitemaps, both lesson pages and hubs, self-canonicals, HTML metadata, robots and links. The release adds recurring URL checks and tests the 14 December revision date for all four paths across builds. |
| Print | Two eight-page signed PDFs. Checked all 24 prompts, answers and explanations, 16 watermarks, 16 QR destinations and both first-page previews. Owner 200, guest 401 and unrelated account 403. The live controls on the older release had two pages apiece and passed all four watermark and QR checks. |
| National reporting | Local growth page and export returned 307/307 for guests, 404/403 for ordinary admins and 200/200 for national admins. Private no-store responses. Synthetic Google and Bing data passed comparisons at five widths and stayed out of other roles. Two isolated job cycles produced daily and weekly reports and one threshold alert without duplication. Live delivery is unverified. |

## Deployment and site inventory

At 2026-12-14T11:44:05.422Z the public release was `63c26ee93e4a2a3fd12abeda298bddc5e61b3f3c`, Render deployment `dep-dcf80md9el5s73a2nc1g`. Later build `dep-dcfbmq0u01pc73b65se0` failed because the workspace ran out of build pipeline minutes. Preserve the existing queue and rollback. No spending or worker changes.

The homepage still showed 25 games. All 31 distinct catalog destinations were canonical and indexable. The other four counters matched 2,030 lessons, 5,624 worksheets, 2,249 magazine entries and 400 coloring pages. The live sitemap index, 14 content maps and languages map passed schema checks. The two lesson URLs returned 200 with matching canonicals and metadata but lacked both new sections and revision dates. The two grade hubs returned 404.

The public acceptance totals include 2,238 reviewed guides, 1,025 detailed explanations, 301 tools and games, 300 calendar or institution pages and 10,512 distinct useful pages excluding news. Only 2,989 of 50,000 worked exercises qualify. The remaining gap is 47,011. The two practice files contain 588 tasks across 49 existing lessons, including this run's 24. The serving commit lacks these tasks. Credit zero pending deployment and live checks. The separate worksheet track has 1,244 of 2,548 eligible difficulty cells satisfied, with 1,304 below ten and 355 empty.

The previous [number line release](KitaAlef-JUMP-LINE-2026-12-14.md) remains pending along with the game count correction and earlier practice revisions. Confirm its two expanded PDFs separately. This run changed neither worksheet batches nor the release queue.

## Reporting and follow-up

On 14 December the production runner logged 150 inspections and 81 URLs sent to IndexNow at 01:28 UTC, followed by Search Console sitemap submission at 06:30 UTC. These are aggregate operations. There is no URL-specific receipt or evidence of Google or Bing indexing for the changes. The supplied service account authenticated but received 403 for GA4 and both Search Console properties for 7–13 December. Confirm Viewer access on the correct GA4 property and read access on the correct Search Console property. Check the deployed identity separately before comparing sessions and Web impressions over matching dates. At 10:55 UTC the news runner had 23 topical candidates, all held, with 16 exhausted and seven in draft. Review fresh source evidence before retrying. None count as published. The public RSS feed at 13:44 Israel time on 14 December held four items, none dated that day. The recent news map held one article.

Follow [the SEO release rules](../AGENTS.md) when Render capacity returns. Confirm the serving commit includes the merge, run the discovery check below, test all rounds and protected prints, and verify actual provider receipts through the existing jobs. Check indexing independently.

```sh
node tests/browser/discovery.mjs /learn/near-doubles-add-one /learn/equals-sign-both-sides /parents/kita-alef /parents/kita-bet
```

## Existing pages awaiting practice revisions

At 2026-12-14T11:52:12.176892+00:00 all 49 lesson pages returned 200 with one heading, title, description, matching canonical, indexable directives and learning sitemap membership. None had a practice section or a matching new prompt. All lacked a learning sitemap modification date. Keep the following existing URLs separate from missing destinations.

- `/learn/first-number-notebook`
- `/learn/two-digit-strategies`
- `/learn/groups-and-products`
- `/learn/fraction-units-and-wholes`
- `/learn/grade-one-shapes-on-the-paper-table`
- `/learn/grade-two-rectangle-rows-and-shares`
- `/learn/ratio-and-reference-whole`
- `/learn/halve-tens-and-ones-separately`
- `/learn/hundreds-regroup-as-tens`
- `/learn/double-one-halve-other`
- `/learn/same-numerator-compare`
- `/learn/take-away-subtraction-story`
- `/learn/israeli-coins-make-amount`
- `/learn/count-on-from-bigger-addend`
- `/learn/greater-less-signs-crocodile`
- `/learn/make-ten-bridge-addition`
- `/learn/subtract-down-through-ten`
- `/learn/number-line-hops-to-twenty`
- `/learn/skip-count-by-fives-ones-digit`
- `/learn/near-doubles-add-one`
- `/learn/equals-sign-both-sides`
- `/learn/coordinate-reflection`
- `/learn/percent-up-then-down`
- `/learn/pythagoras-ladder-wall`
- `/learn/similar-triangles-shadow-height`
- `/learn/cooling-intervals`
- `/learn/polygon-interior-angle-sum`
- `/learn/linear-equation-with-brackets`
- `/learn/inverse-proportion-pumps-hours`
- `/learn/order-of-discounts`
- `/learn/rhythm-phase`
- `/learn/circle-area-radius`
- `/learn/gamblers-fallacy-coin-streak`
- `/learn/negative-base-square-order`
- `/learn/scientific-notation-powers-ten`
- `/learn/scientific-notation-multiply`
- `/learn/ean-thirteen-check-digit`
- `/learn/cube-edge-doubling`
- `/learn/cylinder-label-lateral-area`
- `/learn/ring-area-annulus`
- `/learn/distance-two-points-pythagoras`
- `/learn/two-coins-sample-space`
- `/learn/two-dice-sum-table`
- `/learn/two-dice-difference-table`
- `/learn/rel-freq-estimate`
- `/learn/pythagorean-converse-right-angle`
- `/learn/pythagoras-diagonal-shortcut`
- `/learn/parallel-line-similar-triangles`
- `/learn/degrees-minutes-seconds-map`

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
