# Finding a card · 17 December 2026

**48 new Hebrew exercises** bring the verified total from 4,005 to 4,053 of 50,000. There are 45,947 left. The two lessons retain their original URLs and add no page, worksheet or game credit.

[Product change #619](https://github.com/oraskdev/eshkol/pull/619) · [Contrast correction #620](https://github.com/oraskdev/eshkol/pull/620) · [Production build and browser journeys](https://github.com/oraskdev/eshkol/actions/runs/49959330332/job/153990397376) · [Verification record](../content/completion/search-cards-dec17-live.json)

## Try the two lessons

| Lesson | Activity | Worked exercises |
|---|---|---|
| [חיפוש סדרתי · ד׳–ו׳](https://kitaalef.com/learn/linear-search-worst-case#search-cards) | Compare a missing target with a target in the final position. Both require eight checks. | 24 |
| [חיפוש בינארי · ז׳–ט׳](https://kitaalef.com/learn/binary-search-interval#search-cards) | Choose the lower middle of a sorted range. Compare a match at position eight with one at position four. | 24 |

The learner chooses a card, receives a reason when the choice is out of order, then follows the remaining candidates. The activities cover duplicates, unsuccessful searches and boundary errors. Definitions follow NIST’s [linear search](https://xlinux.nist.gov/dads/HTML/linearSearch.html) and [binary search](https://xlinux.nist.gov/dads/HTML/binarySearch.html). The classroom examples are original. The reviewed answer manifest covers the written problems only.

## Verification

- The first release was `850b1721f7a3864c524edf88fbeed990f2cb9ce0`. After the contrast correction Render served `5a3a97109282d982daf1a8a53906884d594707c6` on `dep-dchkomrtqb8s73da4em0`. Before the change, the two branches differed from the live release only by the December 17 news report and tracker update. No open PR or pending daily-news55 change was found. During rollout, 4 sample rounds saw HTTP 502. All four routes recovered by the 02:23:50 UTC sample after the first release and by the 03:00:52 UTC sample after the second. Review Render startup and readiness timing before the next release. The final check returned 200 on the homepage, News and both lessons.
- TypeScript and 1,561 local tests passed. Independent calculations checked the 48 written answers. A separate array-slicing implementation checked the binary search steps through length 64, including empty ranges and missing values.
- Both learning catalog searches found their lessons. Direct pages matched the expected titles, canonical links, source links, reciprocal links, public prompts and hints. Worked explanations stayed outside public HTML. The lesson sitemap reflected the substantive change on December 17.
- Keyboard and touch journeys passed at 320, 390, 430, 768 and 1440 pixels. We corrected the accessible card name to match the visible order. Visual review caught a low-contrast label on revealed cards that automated scanning missed. The position and status now inherit white text on dark blue and dark green. Browser checks enforce both states at every tested width. An installed Chromium PWA opened and played both lessons.
- Each signed A4 download included 14 watermarked pages. All 28 QR codes decoded to the correct lesson. First-page WebP previews matched the originals. The owner received the file, a guest received 401 and a different account received 403. Nine anonymous reporting routes redirected to login with noindex and no export.
- All five homepage counters agreed with published inventory. They showed 2,054 lessons, 5,887 worksheets, 2,259 magazine items, 400 coloring pages and 32 games. Reviewed guides total 2,246. Accepted inventory also includes 1,025 detailed explanations, 302 tools and games, 300 calendar or institution pages and 10,808 useful pages outside News.
- The separate worksheet track still has 1,206 of 2,548 eligible difficulty cells below ten. Its scripts and content were left untouched.

## News and discovery

The Jerusalem news feed started this run with ten distinct stories and no missing translations. Rechecked all 40 editions in Hebrew, English, Arabic and Russian, including the visible and structured KitaAlef Team byline, four catalogs, reciprocal alternates, source links, dates, RSS, normal and rolling news maps, 30 image variants and eight filtered searches. The shortfall is zero. The source monitor moved from 101 to 102 healthy sources during verification. Ten December 18 leads were rechecked against their feeds and remain unpublished. Keep the Al-Qasemi permissions hold and Shenkar article markup hold.

The index, 14 content sitemaps and the language sitemap passed validation with 11,534 distinct URLs. The discovery check passed on 561 open paths. Four withdrawn Córdoba URLs returned 404 and remain excluded. The latest observed Google sitemap submission was 2026-12-16T07:05:03Z. The inspection batch at 2026-12-17T02:32:18Z reported aggregate coverage of 4270/11534. Across the observed UTC batches the runner recorded 1049 inspection attempts. No URL-specific Google indexing or Bing inclusion receipt was available for these revisions. The existing IndexNow sitemap job deduplicates by URL. The job recorded 0 new URLs and 11,538 known URLs at 2026-12-17T03:00:47Z. The two revised lessons still need provider evidence. Preserve the existing submission and inspection schedule.

GA4 returned **api-disabled** at 2026-12-17T03:00:30Z. Verify the Analytics Data API and reporting identity on the intended property. Compare equivalent dates, time zones and filters before reporting visits. Search Console impressions remain a separate measure. The report and alert jobs completed checks at 2026-12-17T03:00:31Z. Signed-in national reporting, delivery of reports and alerts, and URL-level indexing still require confirmation. No additional worker, subscription or spending change was introduced.
