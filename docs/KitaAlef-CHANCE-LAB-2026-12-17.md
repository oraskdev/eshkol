# Exactly or at least? · December 17, 2026

**48 new problems** bring the verified library to 4,101 of 50,000. Another 45,899 are needed. Both lesson pages already existed. No additional pages, games or worksheets were counted.

[Change #622](https://github.com/oraskdev/eshkol/pull/622) · [Production build and browser checks](https://github.com/oraskdev/eshkol/actions/runs/49971126663/job/154029371057) · [Verification record](../content/completion/chance-lab-dec17-live.json)

## Try the activities

| Hebrew lesson for grades 10–12 | Investigation | Written problems |
|---|---|---|
| [Independent events](https://kitaalef.com/learn/independent-events-at-least-one#chance-lab) | Set the chance of blue to 10%. Compare two spins with four. Why does doubling the spins increase the chance of at least one blue by less than a factor of two? | 24 |
| [Binomial distribution](https://kitaalef.com/learn/binomial-probability-exactly-k#chance-lab) | Try four spins with 50% blue. Exactly two successes gives 37.5%. Switching to at least two adds three and four successes and gives 68.75%. | 24 |

Each activity links to the other. The distribution assumes independent spins with the same probability each time. The written problems include cases where dependence or conditional information changes the calculation. References include the [definition of independence](https://www.probabilitycourse.com/chapter1/1_4_1_independence.php) and the [NIST binomial probability function](https://www.itl.nist.gov/div898/handbook/eda/section3/eda366i.htm). The examples and explanations are original.

## Verification

- Both branches were aligned at 62e28202 before this change. Only the previous verification record differed from the live code. No open PR or outstanding daily-news55 change was found.
- Render served 288cc9bb4183296c632bfcba5e071c6ecd393c8b on dep-dchm0b0ae00c73a7ko8g. During the transition 2 sample rounds included an HTTP 502 response. The homepage, News and both lesson paths returned HTTP 200 at 2026-12-17T04:26:45.480906+00:00. Review the readiness and startup sequence if interruptions persist.
- TypeScript and 1,564 tests passed. Independent ordered-outcome enumeration checked the chart across 63 combinations of trial count and probability. Separate calculations checked all 48 answers, including draws without replacement, thresholds and conditional cases.
- Keyboard, touch, visible results, reflow and automated accessibility checks passed for the tested activities at 320, 390, 430, 768 and 1440 pixels. The installed Chromium PWA navigated between both lessons and reproduced the 68.75% result.
- Both signed A4 files had 14 pages. All 28 pages carried the watermark and correct QR destination. First-page WebP previews matched. Owner, guest and different-account download checks returned 200, 401 and 403 respectively. Public HTML contained prompts and hints and excluded the written solutions. Nine guest reporting and export probes redirected to login with noindex and no export.
- All five homepage counts matched the published catalog. It showed 2,054 lessons, 5,887 worksheets, 2,259 magazine items, 400 coloring pages and 32 games. The acceptance ledger separately shows 2,246 guides, 1,025 detailed explanations, 302 tools and games, 300 calendar or institution pages and 10,808 useful pages excluding News.
- The separate worksheet track has 1,206 of 2,548 eligible difficulty cells below ten. No worksheet changes or duplicate jobs were introduced.

## Discovery and reporting

Both lessons appeared in the catalog and lesson search, with accurate titles, self-canonicals, reciprocal links and dated December 17 sitemap revisions. The sitemap index, 14 content sitemaps and language sitemap passed with 11,534 distinct URLs. All 563 tracked public paths passed discovery checks. Four withdrawn Córdoba editions still returned 404. Keep those paths excluded.

The existing IndexNow job now checks dated lesson revisions from December 17 onward against the live sitemap. A successful request records the revision alongside the prior URL digest. A failed request leaves it eligible for retry. A second edit on the same UTC day with the same revision date will not trigger a second notification. No release-specific IndexNow receipt for the four revised paths was observed at the time of this check. Continue checking the existing worker. Google and Bing inclusion remain unverified. The last observed Search Console sitemap submission was 2026-12-16T07:05:03Z. The latest inspection batch at 2026-12-17T03:36:47Z reported aggregate coverage of 4377/11534. Carry all 563 paths forward until page-specific evidence is available.

GA4 returned **api-disabled** at 2026-12-17T04:25:03Z. Enable the Analytics Data API in the reporting project and verify the identity's property access. Compare like-for-like periods and filters. Search Console impressions and GA4 visits measure different events. Report and alert checks last ran at 2026-12-17T04:25:04Z. Delivery, live super-admin access and private dashboard data still require confirmation. No additional worker, subscription or spending change was introduced.

## Daily news

Today's Jerusalem feed was full when checked. All ten stories were present in Hebrew, English, Arabic and Russian, with no translations missing. Rechecked 40 editions, KitaAlef Team bylines in the article and structured data, reciprocal language links, four catalogs, sources, original publication dates, RSS, normal and rolling 48-hour news sitemaps, 30 image variants and eight filtered searches. The current source monitor reports 102 healthy sources. Ten December 18 leads matched the publishers' pages and feeds. They remain unpublished pending fresh review. Keep the Al-Qasemi permissions and Shenkar markup holds in place.
