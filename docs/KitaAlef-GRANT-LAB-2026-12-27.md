# Grant averages and weekly news coverage · December 27, 2026

[Live evidence and unresolved paths](../content/completion/grant-lab-dec27-live.json) · [Morning publication checks](KitaAlef-NEWS-2026-12-27.md) · [Shared tracker](../content/completion/master-operations.json)

## What changed

The [average grant activity](https://kitaalef.com/en/news/carolina-award-average-bound#grant-lab) asks what follows from [UNC's report](https://www.unc.edu/posts/2026/12/21/carolina-researchs-big-ideas-investments-lead-to-even-bigger-impact/) of 11 grants totaling more than $136 million. Multiplying the four candidate averages by 11 gives 132, 135.96, 136.07 and 143 million. Only the first two products force the true mean above the selected value. A $1 million grant and ten $14 million grants would total $141 million, showing why no such lower bound follows for each award.

All four news catalogs link to this activity and the [elapsed time activity](https://kitaalef.com/en/news/skywatch-2026-12-13#midnight-lab). The original UNC page matched the notice. The [NASA guide](https://science.nasa.gov/solar-system/skywatching/skywatching-tips/whats-up-december-2026-skywatching-tips-from-nasa/) and its series page matched the December 13–14 event. None of ten sampled Israeli trend phrases matched the grant article. The existing stories and embedded exercises add zero standalone pages to the totals.

The national dashboard separates missing stories from incomplete sets of translations for seven closed Jerusalem dates. Production guest redirects passed on 12 pages and exports. Five-width role view checked with synthetic data only. Signed-in production acceptance is pending. One report missing three translations consumes one incomplete story slot. Extra reports on one date cannot erase a gap on another.

## Production evidence

- [PR 750](https://github.com/oraskdev/eshkol/pull/750) · [build and browsers](https://github.com/oraskdev/eshkol/actions/runs/52071288710/job/161006489691) · 7ff9f8223529325dc0fd6f0d3fbc8cdc62ab0ffd · dep-dcobk795efls73elpivg at 07:33:01 UTC.
- [PR 751](https://github.com/oraskdev/eshkol/pull/751) · [build and browsers](https://github.com/oraskdev/eshkol/actions/runs/52076346325/job/161022536339) · 322e0ee4dc24ef635188b7c84b6d43e3d1a9b23b · dep-dcocblfb9u1s73es7hg0 at 08:23:24 UTC.
- Both regular merges reached the Render branch and kitaalef-v2-handoff. The prior release was 8c36247254432384dce0c2fb72239d3bfcf7b8b0. No pending daily-news55 change. Owner PR 724 remained open.
- The production build and desktop and installed mobile browser workflows passed. Local type checks and all 2,103 tests passed on the final revision. Retried a local editorial image timeout with unchanged timeout and reduced concurrency.
- Live checks at 2026-12-27T08:27:18.307598+00:00. All 57 discovery paths passed. The sitemap index and all 15 children passed schema checks. The sitemap inventory has 13,000 distinct URLs. The independent release crawler verified 13,000 canonicals at 08:56:38 UTC. The editorial API separately accepts 12,045 public pages excluding news.
- All five homepage counters were visible at 320, 390, 430, 768 and 1,440 pixels. The catalogs show 2,098 lessons, 7,052 worksheets, 2,260 guides, 400 coloring pages and 60 games. Acceptance counts include 2,246 guides, 2,098 lessons, 53,539 worked exercises, 1,025 detailed explanations, 330 games and tools and 300 calendar or institution pages.
- All 60 news browser cases passed without horizontal overflow. Checked keyboard use, the four answers and the worked examples. Twelve page scans found no automated violations. Contrast and label checks flagged for review on whole pages received focused checks of the activities and their catalog links. The scans do not establish full WCAG compliance.
- Two protected Hebrew article PDFs returned 200 for the authorized account, 401 for guests and 403 for a different account. Both one-page documents had readable canonical QR footers and watermarked previews. Activities run online. No physical print.
- Read-only worksheet reconciliation matched 7,052 unique URLs, 2,484 eligible difficulty cells and 621 unions. The separate curriculum review contains 2,150 excluded pairs. Removing general preschool matches leaves 12 cells below ten. Each difficulty has one exact storytelling sheet for ages 5–6 and zero exact sound-awareness sheets for ages 2–3 and 3–4. The worksheet automation retains ownership.

## Daily editions and discovery

All ten December 27 reports had four editions at intake and after both releases. No new stories or translations required. Each catalog has 84 stories. Of 137 education and academic feeds, 100 passed within 48 hours. Three unpublished Al-Qasemi reports stay on hold after Render received HTTP 403 for publisher robots.txt.

| Language | News catalog | RSS items | December 27 editions | Missing |
| --- | ---: | ---: | ---: | ---: |
| Hebrew | 84 | 30 | 10 | 0 |
| Arabic | 84 | 30 | 10 | 0 |
| English | 84 | 30 | 10 | 0 |
| Russian | 84 | 30 | 10 | 0 |

The regular news sitemap has 336 editions. The 48-hour sitemap has 40. Verified the 40 daily editions and twelve archive editions for canonical HTML, visible and structured KitaAlef Team bylines, metadata, dates, reciprocal alternates, sources and three watermarked WebP sizes per story. All eight filtered searches linked to their activities and stayed noindex.

The first release received acknowledgements for the catalogs and NASA activity. The grant lesson had appeared after its story on the same date. The second release preserves the original publication timestamps and uses 07:33:01.109 UTC for the lesson revision in all four editions. An earlier crawl cannot verify that change.

- 2026-12-27T08:05:24 UTC · IndexNow news catalogs · HTTP 200 · /news, /ar/news, /en/news, /ru/news
- 2026-12-27T08:05:24 UTC · IndexNow news activities · HTTP 200 · /news/skywatch-2026-12-13, /ar/news/skywatch-2026-12-13, /en/news/skywatch-2026-12-13, /ru/news/skywatch-2026-12-13
- 2026-12-27T08:56:41 UTC · IndexNow news activities · HTTP 200 · /news/carolina-award-average-bound, /ar/news/carolina-award-average-bound, /en/news/carolina-award-average-bound, /ru/news/carolina-award-average-bound

IndexNow returned HTTP 200 for 12 of 12 current catalog and activity revisions. Search Console recorded nine sitemap submissions on December 26 at 10:45 UTC. The December 27 04:00 UTC aggregate reported 7,010 indexed out of 12,938 before these releases. No URL-level Google or Bing indexing or traffic confirmation for these revisions. Local Bing Webmaster reporting was unconfigured and GA4 returned api-disabled.

## Next checks

Carry 2,199 active URLs through the existing capped inspection workflow, prioritizing these revisions. Keep the 20 withdrawn and 12 unpublished paths out. Check source access, freshness, corrections, all four feeds and any daily-news55 PR before the next news batch. Verify signed-in production views separately.

Rechecked the primary pages for the Al-Qasemi mural, Berkeley commencement and Georgia research leads for December 28. Keep the mural on hold until publisher access succeeds. Recheck Berkeley before its seven-day cutoff at 20:33:59 UTC. For Georgia, inspect the underlying paper, protect children’s privacy and distinguish reported associations from causation. Nothing was published ahead of schedule. No new jobs, billing or quota changes.
