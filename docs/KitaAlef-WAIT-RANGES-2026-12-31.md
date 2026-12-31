# Comparing time ranges and finding gaps in news activities

December 31, 2026 · Checked 2026-12-31T13:09:20+00:00 · [Evidence and paths](../content/completion/wait-ranges-dec31-pending.json) · [PR 822](https://github.com/oraskdev/eshkol/pull/822) · [Browser and installed PWA checks](https://github.com/oraskdev/eshkol/actions/runs/52967705851)

## Release status

The production and handoff branches started at `7959fb25`. The site still serves `60cf3eaf82fcbee2bd990ddb1fcf3e5da4eaeb69` on Render deployment `dep-dcqu5n6k1f9s739g5ka0`. No daily-news55 PR was open. The separate road safety PR #724 and worksheet work were left alone.

GitHub checks passed for the tree merged at `4cf07ef4bf96b5281988d1d1d83e18ebe34d0dd6`. Render canceled `dep-dcr576tckfvc73euq7tg` because the workspace exhausted its included build pipeline minutes for this billing period. No manual retry, worker, subscription or limit change was made. None of the pending additions counts toward live coverage.

The check across #816–822 covered 35 distinct URLs. Five [civics URLs](KitaAlef-CIVICS-2026-12-31.md) returned 404. Two grade pages, four news catalogs and 24 localized articles returned 200. The public HTML still lacks the new links and activities for [degree shares](KitaAlef-DEGREE-SHARE-2026-12-31.md), [seed sequencing](KitaAlef-SEED-STORY-2026-12-31.md), [light energy](KitaAlef-LIGHT-ENERGY-2026-12-31.md), [park maps](KitaAlef-MAP-LAYERS-2026-12-31.md), [recipe proportions](KitaAlef-RECIPE-SCALE-2026-12-31.md) and time ranges.

## Which stories need classroom activities?

December 29 has the largest gap among the last seven completed Jerusalem days. Eight of its nine stories lack a linked activity. The new UNCG exercise would reduce that to seven, tied with December 28. With all six pending activities and no further changes, the archive would have 36 linked stories and 87 remaining. The table shows the observed release only.

| Public period | Stories | With an activity link | Without one |
| --- | ---: | ---: | ---: |
| December 31 | 10 | 1 | 9 |
| Rolling 48 hours | 20 | 8 | 12 |
| December 24–30 | 39 | 17 | 22 |
| Archive | 123 | 30 | 93 |

Periods overlap. Each of the 120 localized links reached a matching section with worked explanations. An unlinked article can contain inline questions. All 39 previous-week dates were cross-checked against Hebrew article pages and the four catalogs. December 24–26 had no public reports. Over that week, data reading appeared in six reports, models and predictions in four, percentages and budgets in three, source checking in two and time calculations in two. Consider checking the observation interval in the Exeter report next. Distinguish the length of a study from the time between publication and the events described.

The homepage showed 2,132 lessons, 7,121 worksheets, 2,260 magazine items, 400 coloring pages and 60 games. The [live inventory](https://kitaalef.com/api/editorial/progress) counted 2,246 guides, 53,539 worked exercises, 1,034 detailed explanations, 330 tools and games, 300 calendar and institution pages and 12,148 distinct useful pages excluding news. The volume targets are met. The [same-release worksheet record](../content/completion/worksheet-civics-dec31-pending.json) reports 2,520 eligible cells and 630 unions passing. Keep 36 Hebrew-only diagnostic gaps, 13 lesson-link reviews and 2,141 curriculum assessments separate.

## What changed and how it was checked

The [UNCG article](https://kitaalef.com/en/news/uncg-document-wait) now has a four-question activity in the merged tree for grades 6–8. The [university source](https://www.uncg.edu/news/two-awards-recognize-adwoa-arhins-impact-on-international-enrollment/) passed the article and correction checks. Its typical I-20 processing ranges were 7–10 days and 1–3 days. These figures describe form processing only. The smallest endpoint difference is 7 − 3 = 4 days and the largest is 10 − 1 = 9 days. An average saving cannot be derived. In the explicitly fictional example the totals are 34 and 8 days, a difference of 26. Adding two days to each of four new requests reduces the difference to 18.

All four catalog searches found the localized activity in the production build. Filtered results stayed noindex. The eight canonical pages had reciprocal language links and the regular sitemaps recorded the revision at 2026-12-31T12:47:35.737Z. Publication stayed at 2026-12-28T23:28:26.539Z, December 29 in Jerusalem. Updating the article did not put it back in the 48-hour Google News map.

Local browser checks covered 320, 390, 430, 768 and 1440 pixels. Scoped axe checks passed at the endpoints. All 28 keyboard checks kept focus visible above the mobile navigation. Empty answers scored zero, correct selections scored four, and reset cleared the result. All four A4 prints kept questions and worked answers together on the second page.

The national super-admin can now jump to the previous week's date with the most fully translated stories missing a linked activity. Ties are disclosed and the earliest date wins. Quiet days and articles awaiting review or translation stay out. A keyboard test reached and opened the correct date in a synthetic week. Role checks covered four roles, five periods, five widths, CSV and twelve related routes. Only the super-admin saw the national metrics. The stale export returned 409. Fourteen anonymous checks on the deployed version showed no private data and returned no-store and noindex. Signed-in production verification remains open.

The Next production build passed. All 123 focused tests passed after a fixture was updated to expect the date link alongside the article link. The full run passed 2,338 tests in 236 files using isolated PostgreSQL and a local 15-second per-test timeout. Repository settings were unchanged.

## Daily news and January 1 review

Ten originals were public in Hebrew, English, Arabic and Russian, with zero editions missing in each language. All ten matched their publisher feeds and passed correction checks. None matched the nine Israel trend phrases. No story was added beyond the daily cap and no future editions were published.

The review covered 70 feeds and retained 25 potential leads with source links and specific holds. ORT robots returned 473, Ohio State was unavailable and UBC education requires permission review. Recheck dates, originality, corrections, rights and timeliness before authoring.

- Compare [Rochester's statement](https://www.rochester.edu/newscenter/advancing-our-mission-through-academic-excellence/) with the [provost's guidance](https://www.rochester.edu/provost/gen-ai-education/). Identify which classroom uses of AI require an instructor's decision. Check whether the guidance changed and keep its institutional scope clear.
- [UCF's announcement](https://www.ucf.edu/news/tomorrows-world-today-ucf-showcases-the-future-of-ai-healthy-aging-at-ces-2027/) describes a planned demonstration. [CES](https://www.ces.tech/) lists January 6–9. Confirm the exhibit listing and ask what evidence would establish an accessibility benefit.
- The two USC article requests failed. Washington's research roundup failed headline matching. Keep the earlier holds for timestamp discrepancies, missing articles, insufficient source text, duplicates and rights. Exclude unrelated footers and personal contact details.

## Discovery and outstanding checks

The current public site passed read-only Chromium checks on eight pages across five widths, including headings, language, canonicals, catalog links and manifest. Service workers were disabled for the public check. CI tested the installed PWA separately.

All 40 daily pages passed body, title, description, visible and structured KitaAlef Team bylines, dates, canonical, indexing directives and reciprocal alternate checks. RSS titles, GUIDs and publication dates agreed. All 40 image responses matched watermarked files. The four earlier UNCG editions retained the original dates and had 12 working article image references. The 68 held URLs returned 404 and remained out of both news maps. The 15 child sitemaps contained 13,278 distinct URLs, including 492 regular news entries and 80 rolling news entries.

Search Console logged nine sitemap submissions on December 30 at 12:30 UTC. The December 31 03:19 UTC run recorded one inspection and aggregate coverage of 7,262 of 13,278. The IndexNow HTTP 200 receipts at 05:55 UTC cover the earlier stream activity and catalogs. Google and Bing indexing for this revision remains unconfirmed. All eight changed paths remain among the [2,604 inspection paths](../content/completion/stream-means-dec31-live.json). Keep the 253 additional unresolved URLs separate under existing quotas.

GA4 reported `api-disabled` at 05:23 UTC. Report and alert checks completed at 12:50 UTC. Delivery remains unverified. Keep the [master tracker](../content/completion/master-operations.json) open for provider comparisons, cost reconciliation, production roles, report delivery, device checks and individual content reviews. Once Render resumes, check the deployed commit, all 35 public paths, dates, language searches, print behavior, protected reports and new provider receipts.
