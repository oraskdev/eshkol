# December 31 · Recipe proportions and weekly news skills

Checked 2026-12-31T12:13:09+00:00. [Release evidence](../content/completion/recipe-scale-dec31-pending.json) · [PR 821](https://github.com/oraskdev/eshkol/pull/821) · [Browser and installed PWA workflow](https://github.com/oraskdev/eshkol/actions/runs/52959967876)

## Release decision

The public site still serves `60cf3eaf82fcbee2bd990ddb1fcf3e5da4eaeb69` on Render deployment `dep-dcqu5n6k1f9s739g5ka0`. The production and handoff branches started at `2c3259d5`. No daily-news55 PR was open. The separate road safety PR 724 remains untouched.

The browser workflow passed for the product tree merged at `d09f3f5930a2a451ac621c187111dc1453427f16`. Render canceled `dep-dcr4d2vf3r2c7387e190` because this workspace exhausted its build pipeline minutes for the current billing period. No additional build was requested, no job was created and spending limits were unchanged.

The 31 distinct paths pending across #816–821 were checked again. Five [civics pages](KitaAlef-CIVICS-2026-12-31.md) still return 404. The two existing grade pages and 24 news URLs return 200. The current catalogs and articles lack the five activities for [degree shares](KitaAlef-DEGREE-SHARE-2026-12-31.md), [seeds](KitaAlef-SEED-STORY-2026-12-31.md), [light displays](KitaAlef-LIGHT-ENERGY-2026-12-31.md), [park maps](KitaAlef-MAP-LAYERS-2026-12-31.md) and recipe proportions. None received production credit.

## Where the public library is thin

The December 31 Jerusalem edition reached ten reports in each of Hebrew, English, Arabic and Russian. All translations are present. The daily cap was respected. Only one story currently has a linked exercise. Four of today's ten stories would still lack one if the five pending activities all deploy and the rest of the edition stays unchanged.

| Public catalogs | Originals | With linked activity | Without one |
| --- | ---: | ---: | ---: |
| December 31 | 10 | 1 | 9 |
| Most recent 48 hours | 20 | 8 | 12 |
| December 24–30 | 39 | 17 | 22 |
| Entire archive | 123 | 30 | 93 |

The periods overlap. A missing link does not establish that an article has no classroom questions. All 120 localized activity links reached a unique matching section with explanations. The weekly count uses matching dates and links in the four catalogs. All 39 Hebrew articles also passed publication date, canonical and alternate URL checks. The following counts use the skill definitions on the deployed commit. They measure availability, not usage.

| Skill | Stories | Distinct publication days |
| --- | ---: | ---: |
| Data reading | 6 | 3 |
| Models and predictions | 4 | 3 |
| Percentages and budgets | 3 | 3 |
| Source checking | 2 | 2 |
| Time calculations | 2 | 2 |

The clearest near-term gap is December 29. Eight of nine public reports have no linked activity. One useful follow-up for today is to compare dates of events and publication in the Utah band story. A separate source-checking exercise could distinguish editorial selection from readership in the Hawaiʻi research roundup.

The five homepage counts matched 2,132 lessons, 7,121 worksheets, 2,260 magazine items, 400 coloring pages and 60 games. The accepted inventory reports 2,246 guides, 53,539 worked exercises, 1,034 detailed explanations, 330 tools and games, 300 calendar and institution pages and 12,148 useful non-news pages. These meet the volume targets. The same-release [worksheet audit](../content/completion/worksheet-civics-dec31-pending.json) records all 2,520 eligible difficulty cells and 630 unions passing. It keeps 36 Hebrew-only gaps, 13 lesson-link reviews and 2,141 curriculum assessments separate. No worksheet content was changed.

## Local product checks

The [Utah cooking interview](https://kitaalef.com/news/utah-sardinia-recipes) links to the [original university story](https://attheu.utah.edu/facultystaff/cooking-with-amore/). The new grades 5–6 exercise uses a fictional classroom recipe. Four servings need 240 g of apples, 160 g of pears and 80 g of grapes. The rendered amounts independently give 60 g of apple per serving, 240 g of pear for six servings and nine servings from 180 g of grapes. The final stock supports five whole servings because a sixth needs 30 g more apple. The catalog example scales 90 ml of juice for three glasses to 150 ml for five.

All four language searches found the activity. Search results were noindex. The eight article and catalog pages had self-canonicals, reciprocal alternates and the expected sitemap modification time of 2026-12-31T11:52:49.867Z. The original publication times stayed unchanged. Local discovery checked 15 child sitemaps. Eight pages fit at 320, 390, 430, 768 and 1440 pixels. Scoped axe checks passed at both extremes and all 28 keyboard focus checks passed. Blank responses scored zero, the correct selections scored four and reset cleared the result. All four A4 prints kept the quantities, questions and expanded explanations together on page two.

The restricted dashboard now separates weekly skill counts from dates of publication. A fixture with three data activities across two dates verified the distinction. Unavailable data, corrections and incomplete translations cannot create coverage. The production build passed. The 117 focused tests passed before a local cache cleanup error. A clean full run passed 2,332 tests across 235 files with a 15-second local timeout. Synthetic dashboard tests covered four roles, five date ranges, the five widths, exports and twelve related routes. Only the national super-admin saw metrics. The stale weekly export returned 409. Fourteen guest paths on production returned no private data with no-store and noindex. Production role verification remains open.

## News and January 1 leads

The ten current reports matched publisher feeds and passed correction checks. None matched the nine Israel trend phrases. The feed review covered 57 sources. ORT's robots request returned 473, the Ohio State feed was unavailable and the UBC education feed requires a permissions review. No future editions were published. The evidence retains URLs, timestamps and hold reasons. Recheck primary evidence, relevance, licensing, corrections and overlap before writing.

- The Mathematical Association of America's [teaching essay](https://maa.org/math-values/slow-down-and-enjoy-the-craft/) could support a lesson on explaining a solution. Its time element agrees with RSS, but the publication check failed. The [puzzle call](https://maa.org/math-values/maamg-call-for-puzzle-submissions/) also lacks enough article text. Keep both on hold.
- The Hartman [constructive disagreement resource](https://heb.hartman.org.il/constructive-disagreement/) lacked the required article markup. Two Johns Hopkins links yielded no article. The University of Texas profile failed the canonical check. Three Connecticut reports failed publication time verification.
- Retain the earlier date, duplicate coverage and source holds. The Hawaiʻi tuition decision has a pharmacy exception. The Colby river project describes planned work. The Washington University award has only two relevant paragraphs. Do not use footer copy or submitted photos.

## Discovery and operations

The pre-deployment Chromium check on the current public site verified all eight pages across five widths, including language, heading, canonical, reciprocal catalog link and manifest. Service workers were blocked for this read-only check. Installed PWA behavior was tested separately in CI.

All 40 daily pages passed source, body, title, description, visible and structured KitaAlef Team attribution, dates, self-canonical, indexing and alternate checks. RSS titles, GUIDs and dates agreed. All 40 image responses matched watermarked assets. All 68 held paths stayed outside the news maps and returned 404. The 15 live child maps contained 13,278 distinct URLs, with 492 news entries and 80 rolling entries.

Search Console logged nine sitemap submissions on December 30 at 12:30 UTC. The December 31 03:19 UTC run recorded one inspection and aggregate coverage of 7,262 of 13,278. The 05:55 UTC IndexNow HTTP 200 receipts are for the earlier stream exercise and catalogs. No individual Google or Bing indexing verdict was obtained for the pending changes. All eight affected paths are already among the [2,604 inspection paths](../content/completion/stream-means-dec31-live.json). Carry the 253 additional unresolved URLs separately under existing quotas.

The December 31 GA4 property check at 05:23 UTC reported `api-disabled`. The 11:55 UTC logs show that alert and report checks ran. Delivery is unverified. Keep the [master tracker](../content/completion/master-operations.json) open for GA4 comparisons, production access, report delivery, cost reconciliation, device checks and item-level reviews. After the pipeline resumes, verify the deployed SHA, repeat the 31 path checks and recheck language searches, prints, dates, restricted reports and provider receipts.
