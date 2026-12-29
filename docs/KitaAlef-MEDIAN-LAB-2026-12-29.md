# Grade 7–9 statistics and changes in Google inspection results

[Public activity](https://kitaalef.com/learn/replace-or-add-median) · [PR 790](https://github.com/oraskdev/eshkol/pull/790) · [Browser CI](https://github.com/oraskdev/eshkol/actions/runs/52578784008) · [Checks and outstanding URLs](../content/completion/median-lab-dec29-live.json)

Verified 2026-12-29T18:58:47+00:00. The production and handoff branches started at 4a3d1870. The six files beyond live b535c650 recorded worksheet verification. Both branches received regular merge b9015f819ea4395b2677f13ad77c9c622fb39631. Render deployment dep-dcpvcba9lscs73f1r8d0 went live at 2026-12-29T18:19:13.235111Z. The release API agreed before and after verification. No daily-news55 PR was open. The conflicting [Grade 6 worksheet PR](https://github.com/oraskdev/eshkol/pull/724) remains separate.

## What changes when a trip is added?

Five trips took 2, 4, 5, 7 and 12 minutes. Learners compare correcting the last time with adding a sixth trip. Highlighted middle positions explain how the two lists can have the same mean and different medians.

| Report in minutes | Mean after correction | Median after correction | Mean after addition | Median after addition |
| ---: | ---: | ---: | ---: | ---: |
| 18 | 7.2 | 5 | 8 | 6 |
| 30 | 9.6 | 5 | 10 | 6 |
| 42 | 12 | 5 | 12 | 6 |

The [Department for Education curriculum](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#key-stage-3) covers comparing distributions using measures of centre and considering outliers at Key Stage 3. The Hebrew examples are original. Python statistics independently checked all six browser results. The separate waiting-time problem gives 72 minutes across six observations, a mean of 12 and a median of 8. The [companion lesson](https://kitaalef.com/learn/mean-vs-median-skew) links back. Both pages have December 29 lastmod.

## National dashboard

The comparison now lists the previous count, current count and signed change for each changed inspection result among URLs without confirmation. An increase in failed inspections can therefore be distinguished from a change in duplicates. A missing day, an invalid count breakdown or a day without inspections prevents comparison. Zero is meaningful only after both snapshots reconcile. A difference in totals cannot identify individual pages moving between states.

In isolated test data, duplicate results increased from 0 to 3, discovered results rose from 42 to 44 and errors fell from 10 to 0. A separate test kept the unconfirmed total flat while three reasons changed. These fixture values do not describe the live site. No new provider requests or personal data are needed for this comparison.

## Live checks

- Next production build, type check and 2,221 tests in 208 files passed. The final browser workflow covered desktop, mobile and installed mode.
- All four audience catalogs linked to the new activity. Grade filters included 7–9 and excluded 6 and 10. The activity fit five widths from 320 to 1440 px. All 25 keyboard focus checks passed locally and live. Automated main-region WCAG A and AA checks found no violations at the extremes.
- The isolated signed PDF returned 401 for a guest, 403 across accounts and 200 for its owner with no-store and noindex. Both PDF footers and the watermarked live preview decoded to the lesson. The print generator shuffled the answer choices between builds. Both production guest requests returned 401.
- Fourteen anonymous production admin routes required sign-in and excluded indexing. Isolated guest, teacher and classroom admin sessions could not read national metrics or exports. The synthetic super admin saw the report and five date ranges. Signed production downloads, privileged production views, hardware checks and physical printing remain unverified.
- All 15 child maps and 52 requested pages passed discovery checks. The homepage matched 2,123 lessons, 7,081 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. Production acceptance counted 2,246 guides, 53,539 worked exercises, 1,034 detailed explanations, 330 tools and games, 300 calendar and institution pages and 12,099 public pages outside News. The activity counts once as a lesson.
- All 2,520 eligible worksheet difficulty cells still pass with unchanged eligibility. The worksheet track retains the [14 links and Hebrew coverage gaps](KitaAlef-GRADE4-BUDGET-2026-12-29.md). It should check the age and task of median-outlier before considering reassignment. No worksheet changed.

## December 29 News in Jerusalem

Ten stories appeared in each language before and after deployment. All 40 editions were already present. No new editions or translations were needed. Each catalog linked to all ten and contained 104 unique stories overall. All 40 checks covered the full body, visible and structured KitaAlef Team credit, metadata, dates, canonicals, reciprocal language links, RSS, search and A4 rendering. Forty distinct shared image files matched the repository. The regular News sitemap listed 416 editions and the 48-hour map listed 80. Sixty held or excluded paths were absent from both.

## December 30 leads awaiting editorial review

- [Hawaiʻi and Meiji](https://www.hawaii.edu/news/2026/12/28/lessons-in-kuleana-with-japan/) could illustrate how universities teach responsibility to local communities through international exchange. Distinguish the November 21 symposium from the December 28 Hawaiʻi report.
- [Elon University](https://www.elon.edu/u/news/2026/12/28/introducing-elons-center-for-humanity-in-business/) describes a new business education centre. Check what students can already join and what remains planned. Both leads had official feed entries and canonical articles. Neither is scheduled.
- The student research and workforce funding alternatives matched primary feeds. The Utah feed returned 403. The football item lacked a clear education angle. Two Qasemi reports and one Beit Berl report remain held. No lead matched the ten usable Israeli trend phrases. Recheck timeliness, original sources, corrections, duplication and image rights before using any item.

## Provider receipts

On December 29 at 03:28 UTC, the existing Google inspection job reported seven inspections and an aggregate 7,227 of 13,130 indexed. At 11:45 UTC, Search Console logged nine sitemap submissions. Both events predate this deployment.

At 18:53 UTC the release crawl verified 13,134 canonical URLs. IndexNow reported two submissions, with an HTTP 200 receipt naming /learn/mean-vs-median-skew. The log did not identify the second URL. GA4 reported its API disabled at 18:21 UTC, so a traffic comparison was unavailable. The scheduled growth report and alert checks completed at 18:55 UTC. Delivery to recipients remains unverified.

All 2,440 active paths and 255 other unresolved URLs remain in public sitemaps. Keep the new and revised lessons in the existing inspection process. Neither submission nor the release crawl establishes individual Google or Bing indexing. No job, cap or billing change was made.
