# KitaAlef release verification, 14 December 2026

## Latest verified release

Production served `fc39cdf88b83aad996bdf7d72e5c62f6368267c5` on 14 December at 14:18 UTC from Render deployment `dep-dcfvcfmk1f9s73bfvik0`. The previous release `d286b2e178a47554c621194ef5d45ac1c75f78f8` was deployed as `dep-dcfuq8ek1f9s73besbjg`. Both code PRs passed the real production build, desktop, mobile and installed-app checks. The final local suite passed 1,448 tests plus three independent sitemap inventory tests.

- [PR 532 checks](https://github.com/oraskdev/eshkol/actions/runs/49292593361/job/151663613186) and [PR 533 checks](https://github.com/oraskdev/eshkol/actions/runs/49299816283/job/151688840978) cover the merged product changes.
- The final public inventory contained 11,149 distinct URLs across 15 sitemap files. All 137 follow-up destinations had modification dates. Eleven were dated 13 December and 126 were dated 14 December. This resolves the 77 missing dates recorded in the recovery snapshot. The homepage and acceptance totals below still matched. Sitemap URLs include hubs and localized pages. They count separately from reviewed content.
- The IndexNow runner logged 89 URLs submitted at 13:26 UTC and zero further URLs in its 14:06 UTC pass. It knew 11,149 URLs. The logs do not identify which URLs were accepted for indexing.
- Production still logged GA4 API disabled at 14:17 UTC. The owner-supplied identity authenticated at 13:37 UTC but received HTTP 403 for Analytics and both Search Console property forms. The identity used for the successful production submission has not been independently confirmed. Use the project-specific activation link in the national growth dashboard.
- [PR 533](https://github.com/oraskdev/eshkol/pull/533) enabled the existing full syndication check on the two reports. The publishers’ full RSS bodies and primary pages matched the required evidence digests in independent checks. Summary-only feeds, conflicting headlines, HTTP errors and removed pages failed the simulated checks as required.
- The production worker held both reports at 14:18 UTC. Al-Qasemi returned 403 for its robots file. The Shenkar page lacked article markup and its feed response failed the declaration check. Neither report appeared in the RSS feed. Both candidate paths returned 404 and remain outside the list of public URLs. Today’s observed news count was zero of ten. Do not promote either report or submit its URL until source verification and actual publication succeed.
- Keep the existing five-minute runner and daily cap. Review the publishers’ public feed availability from the deployment environment. Seek publisher approval or a permitted alternative source if access remains restricted. The source registry still includes `kafr-qasim-arabic-public-language` and `shenkar-lighting-design-awards-2026` while their evidence remains timely. Recheck the separate Google access issues, each new URL’s inspection outcome and the outstanding content targets.

## Release history

The public release at 12:40 UTC was `63c26ee9`. Two earlier builds failed after the build allowance ran out. Later changes had accumulated on both branches. A single deployment of their shared tip `8e2e54f592e8b59380606f77db3e37a4829a80a3` succeeded in `dep-dcfu78vb9u1s73d03krg`. During the switchover the site briefly returned 502. The homepage returned 200 again at 12:58 UTC. The rollback configuration was preserved. No change was made to plans, budgets, atomic spending reservations, classroom permissions, the worksheet publisher or job schedules.

[Production receipts for the recovery](../content/completion/dec14-growth-recovery.json) include the previously missing URLs, their observed dates, file hashes, QR checks and the public inventory. [PR 532](https://github.com/oraskdev/eshkol/pull/532) adds two dated reports and updates sitemap dates for 77 pages first published on this release. The audit now checks all 14 required content categories plus languages, accepts additional maps and sequential shards, and rejects duplicate and private paths. The old check rejected every index containing more than 14 maps.

## Public inventory

| Homepage link | Before | Verified | What changed |
|---|---:|---:|---|
| [Games](https://kitaalef.com/games) | 25 | 32 | Six playable destinations were omitted from the old counter. The new ten-seat bus brings the catalog to 32. |
| [Lessons](https://kitaalef.com/learn) | 2,030 | 2,033 | Three new lessons. Further practice on 49 existing lessons does not add another lesson. |
| [Worksheets](https://kitaalef.com/worksheets) | 5,624 | 5,684 | The worksheet track added 60 standalone pages. |
| [Magazine](https://kitaalef.com/magazine) | 2,249 | 2,257 | Eight new guides. 2,246 qualify as reviewed editions. |
| [Coloring](https://kitaalef.com/coloring) | 400 | 400 | No new drawings on this release. |

All 80 previously missing URLs served 200. The discovery check covered these pages, 49 revised lessons and eight magazine editions. All 137 had a matching canonical, indexable public HTML, metadata and sitemap membership. The guide sections matched the published text. The 49 lessons matched all 588 prompts. The accepted totals were 3,577 of 50,000 worked exercises, 1,025 detailed explanations, 302 tools and games, 300 calendar and institution pages and 10,584 useful pages excluding news. Raw question totals, news and drafts do not close the gap of 46,423 worked exercises.

### Accessibility and classroom safety

At 320, 390, 430, 768 and 1,440 CSS pixels, the counter links were visible and hit-testable. The ten-seat bus passed all nine rounds, retry, undo and restart. Four number-line and equality activities passed keyboard exercises and focused automated accessibility checks. Installed Chrome at 420 pixels opened the Grade 1 hub, near doubles, number line and bus in standalone mode. This covers the tested components and browser. Physical iOS and Android checks remain open.

All 49 signed practice PDFs were checked for the printed task, answer and explanation text. All 392 A4 pages had the watermark and decoded to the correct lesson in the QR footer. The first-page previews matched. Guests received 401, a second account 403 and the issuing account 200 with no-store. Guest requests for growth, search analytics, visitors and growth export redirected with 307. Signed links, private screenshots and credentials are excluded.

### Separate worksheet track

The age-matched-source-v1 response reconciled with 5,684 unique worksheet sitemap destinations. Of 2,548 eligible difficulty cells across 637 curriculum-supported pairs, 1,268 met ten, 1,280 fell short and 351 were empty. Every all-level union matched its direct URL set. Only 341 unions reached ten. Keep the 2,287 unsupported subject and cohort combinations in curriculum review. These are inventory checks. Independent printable acceptance remains with the worksheet track.

### Reports and search

Production logged an Analytics Data API disabled response at 12:58 UTC. The supplied identity separately authenticated but lacked read access for the GA4 property and both Search Console property forms for 7–13 December. Verify the Cloud project and reporting identity shown in the national dashboard, enable Analytics Data API there and grant the exact GA4 identity Viewer. Verify the existing Search Console identity independently before changing access. Compare GA4 sessions and Search Console Web impressions over matching dates and properties. Keep first-party activity separate. A successful scheduled job does not establish accurate provider totals.

The production runner reported 150 URL inspections and 81 IndexNow sends at 01:28 UTC. Search Console sitemap resubmission was logged at 06:30 UTC. Both preceded this release. Carry the 137 URLs in the recovery receipts and the two reports through the existing quota-limited checks. No new URL is credited as indexed or receiving search traffic on that basis. Google News inclusion and Bing indexing also need provider evidence.

### Daily news

At 12:58 UTC the news worker held all 23 topical candidates. Fourteen were exhausted, seven remained drafts and two were declined. The RSS feed contained four items and none dated today. Ten sampled feeds yielded 17 topical headlines with no exact match to the ten usable Israeli Trends phrases sampled. The two original classroom reports were sourced from the publishers’ own feeds and pages. Two isolated publisher cycles produced two records without duplication. Neither those tests nor a merge count toward the daily ten. Keep primary-source checks and the publication cap in place.
