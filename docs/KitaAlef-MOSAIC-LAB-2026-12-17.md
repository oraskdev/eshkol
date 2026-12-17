# Practice bank and geometry · December 17, 2026

**53,490 accepted exercises** against a target of 50,000. [Current evidence](../content/completion/area-bank-dec17-live.json) · [Mixed-number practice](https://kitaalef.com/learn/mixed-number-improper-fraction#practice-bank) · [Production build and browser workflow](https://github.com/oraskdev/eshkol/actions/runs/50073562326/job/154375145677).

The original 4,197 exercises, 48 independently checked area tasks in #634 and 49,245 verified practice problems from #636 count once. Checked one actual prompt and response on each of 113 live lesson panels. #638 fixed grading and metadata with zero extra exercise credit. The question bank uses parameterized problems. Its independent Python solver matched the committed answer verification file byte for byte across 47 families. The numerical checks do not establish the instructional value of every problem.

[PR 636](https://github.com/oraskdev/eshkol/pull/636) added the practice bank. On release 1151c299805729139ab4b236511b007a30dbe691, 58 of 113 changed lessons had stale sitemap dates. I reproduced a grading error where a space separating a whole number from its fraction disappeared. [PR 638](https://github.com/oraskdev/eshkol/pull/638) fixed both problems. Numeric and Hebrew notation now agree for all 453 mixed-number items. Joining digits produced a different value 400 times and an equivalent fraction 53 times. Each case received the correct grade.

## Live checks at 2026-12-17T15:32:24.367599+00:00

- Render dep-dchvh78uv8cc73839kvg served e5dc133282a2dcec4b93d3fef30ba7ace12f6945. TypeScript and 1,628 tests passed. Each of 113 lessons showed the first prompt before submission and returned its matching worked explanation after submission. The API restricted caching of the result. The browser checks included touch and keyboard, clean score updates, new prompts, correct Hebrew and improper fractions, and incorrect joined digits at 320, 390, 430, 768 and 1440 px.
- [PR 639](https://github.com/oraskdev/eshkol/pull/639) rebuilt eight games and added eleven. I found accessibility failures in 16 games during play and corrected them in [PR 641](https://github.com/oraskdev/eshkol/pull/641). The scoreboard now reports the same round visually and to screen readers. Digit labels match the Hanoi controls and the sorting bin has stronger contrast. [Build and browser tests](https://github.com/oraskdev/eshkol/actions/runs/50078585648/job/154392815332) passed. All 19 games started, paused and resumed at 320 and 1440 px. Automated title and play checks found no remaining WCAG A or AA violations in the tested states. Device and screen reader review remains open.
- Both area activities passed again in Chromium and installed mode. The signed PDFs passed all 28 page checks, with watermarks and QR destinations verified. Guest and second-account requests failed appropriately. All 10 anonymous dashboard probes denied access. Private national views still require authorized live validation.
- Homepage counts were 2,060 lessons, 5,917 worksheets, 2,260 magazine items, 400 coloring pages and 43 games. The editorial counts were 2,246 accepted guides, 1,025 detailed explanations, 313 combined tools and games, 300 calendar and institution pages and 10,855 useful pages excluding news.
- The independent worksheet audit found 1,354 of 2,548 eligible difficulty cells at ten and 1,194 below ten. The worksheet automation retains ownership.
- Ten stories in each language passed the catalog, source, byline, image, RSS, hreflang and News checks. No additional reports were published. Revalidate tomorrow's ten leads before use.
- All 11,600 distinct sitemap URLs were counted. The index, 14 regular sitemaps and 48-hour news map passed. Every practice lesson carries the correct revision. 708 public pages passed targeted discovery. A strict string assertion on the root URL failed. I checked it separately and confirmed the same HTTPS origin and root path with and without the trailing slash. The homepage has the new site name variants in its metadata and structured data. Its sitemap entry omits lastmod.
- [PR 643](https://github.com/oraskdev/eshkol/pull/643) rebuilds 22 existing puzzle pages. It was building separately when these checks ran. Its 22 paths are in the 731-URL follow-up list alongside the homepage and 708 checked paths. No extra game or page credit was taken.
- The two area lessons received the early IndexNow acknowledgement. Later lesson and game acknowledgements remain unconfirmed.  IndexNow returned HTTP 200 for a batch of 2 at 2026-12-17T13:32:20.445100043Z. Logged batch samples do not establish individual indexing.
- The existing Search Console job reported submitted 1 sitemap at 2026-12-17T07:54:02Z. Inspection use reached 1,200 before the new release. The latest aggregate inspection result was 4377/11534 at 2026-12-17T03:36:47Z. Carry 731 activeInspectionPaths from area-bank-dec17-live.json. Four withdrawn Córdoba editions remain excluded. Keep Al-Qasemi and Shenkar held. Recheck GA4 access, report delivery and quota-limited URL inspection.
- GA4 reported **api-disabled** at 2026-12-17T15:28:44Z. Enable the Analytics Data API in the reporting project and check property Viewer access. Confirm actual delivery separately from completed report and alert checks. Transient HTTP 502 responses occurred during deployment. The final probes returned HTTP 200.

## Earlier release · PR 634

The figures below describe the initial area release before the practice bank went live.


[Parallelograms, grades 4–6](https://kitaalef.com/learn/rectangle-pushed-parallelogram-area#mosaic-lab) · [Triangles, grades 4–6](https://kitaalef.com/learn/grid-triangle-enclosing-rectangle#mosaic-lab) · [Evidence](../content/completion/mosaic-lab-dec17-live.json)

Each lesson includes three challenges and 24 original Hebrew problems. Slide the top of a parallelogram horizontally and the height stays constant. Raise it by one square and the area grows by six. In the triangle investigation, adjust two points and see how the three colored corners account for the space outside the triangle.

[Illustrative Mathematics, Grade 6, Unit 1, Lesson 6](https://im.kendallhunt.com/MS/students/1/1/6/index.html) and [Lesson 9](https://im.kendallhunt.com/MS/students/1/1/9/index.html) support the area methods. The existing grade band is 4–6. The half-square calculations are best introduced with teacher support in the younger grades. Checked rectangle products, inverse calculations, perimeter and triangle areas. Tests check all 59 grid positions, reachability of every challenge, answer digests and separation of protected solutions from public hints.

## Initial progress before PR 636

| Accepted measure | Live | Target | Shortfall |
|---|---:|---:|---:|
| Guides | 2,246 | 2,000 | 0 |
| Lessons | 2,060 | 2,000 | 0 |
| Detailed explanations | 1,025 | 1,000 | 0 |
| Worked exercises | 4,245 | 50,000 | 45,755 |
| Tools and games | 302 | 300 | 0 |
| Calendar and institution pages | 300 | 300 | 0 |
| Useful pages excluding News | 10,844 | 9,600 | 0 |

The increase from 4,197 to 4,245 reflects checked tasks only. The two lesson URLs already existed. The homepage showed 2,060 lessons, 5,917 printables, 2,260 magazine items, 400 coloring pages and 32 games. A scheduled [magazine article](https://kitaalef.com/magazine/eighth-day-label) appeared before this run. We verified its catalog link and retained it in search follow-up without increasing the reviewed-guide count.

The worksheet audit matched the active denominator. Of 2,548 eligible difficulty cells, 1,354 reached ten and 1,194 remain below ten. Of 637 distinct age and subject combinations, 358 reached ten unique URLs across levels. The worksheet automation retains ownership.

## News

The Asia/Jerusalem day started this run with ten timely stories available in each of Hebrew, English, Arabic and Russian. Rechecked all 40 published editions and found zero missing translations. Verified visible and structured KitaAlef Team attribution, source links, full sections, dates, reciprocal language alternates, four News hubs, RSS, the regular and rolling 48-hour maps and 30 image files. No additional story was published. The trend reader returned eight terms and none matched a current Hebrew news headline. Ten December 18 leads matched publisher feeds and source page headlines, dates and canonicals. Recheck source corrections, dates, educational relevance and rights before use. Retain the Al-Qasemi and Shenkar holds. Four withdrawn Córdoba editions still returned 404.

## Release and privacy

- [PR 634](https://github.com/oraskdev/eshkol/pull/634) · [Production build and browser workflow](https://github.com/oraskdev/eshkol/actions/runs/50057463243/job/154319288360). The two branches started at 2a30b49e6be1c56b6bc6a1609fd6ea6420f5b4e2. The pending difference from production was evidence only. There was no open PR and daily-news55 was merged.
- Render served 376d8fc20fd3cc8518d91d17ec86a2c70f04ee97 on dep-dchu02qvcj2c738s709g. We sampled the homepage, News and both lesson routes during deployment. There were 2 sampling rounds with at least one HTTP 502. All four returned 200 at 2026-12-17T13:34:20.142231+00:00. See the transition records for individual samples. Review the recurring startup gap. Its exact duration is unknown.
- TypeScript passed. All 1,585 tests passed. Mobile and desktop checks covered keyboard input, touch, focusable controls and reflow at 320, 390, 430, 768 and 1440 pixels. Automated accessibility checks found no violations in the tested regions. The installed Chromium PWA opened both lessons and reached the target area.
- Checked two signed 14-page A4 files against the questions and solutions. All 28 pages had a watermark and the correct QR destination. First-page WebP previews matched. The authorized test account received HTTP 200, an anonymous request received 401 and a different account received 403. No protected file or signed link appears in this report.
- Nine anonymous dashboard and export probes redirected to login with noindex and no downloadable export. Isolated tests with role fixtures checked ordinary administrator denial and super-admin access, suppression of small aggregates and private route exclusion. Live authenticated dashboard access remains unconfirmed. A local output directory was missing at first during protected-file verification. A complete repeat passed for both downloads.

## Reporting windows

The national dashboard now shows independent changes in GA4 views and active users against the previous day and the same weekday a week earlier. A day with more views can have fewer users. Missing or suppressed endpoints keep both differences hidden. The comparison between Google and site views continues to exclude shifted boundaries. A Jerusalem calendar date can cross two UTC dates. The table retains the separate reported counts and the overlap explanation shows the actual hours. We did not estimate missing hours or reconstruct suppressed totals. Local component checks covered UTC, Jerusalem, the London daylight saving transition and missing timezone data at all five widths, using synthetic fixtures. This change affects page view comparisons. GA4 sessions and Search Console impressions require separate provider evidence.

## Search and reporting

The index, all 14 content sitemaps and the language sitemap passed. The inventory contained 11,589 distinct canonical URLs. Both lesson URLs passed metadata, linked discovery, search, indexability and December 17 modification-date checks. The active list contains 625 public paths, including the two revised lessons. Preserve them until URL-level inspection evidence is available.

The last observed Google sitemap submission was at 2026-12-17T07:54:02Z. At 2026-12-17T03:36:47Z, the last inspection batch reported aggregate coverage of 4377/11534. The existing daily budget of 1,200 inspections was consumed before release. The existing IndexNow job received HTTP 200 for both revised lesson paths on 2026-12-17 at 13:32:20 UTC. Google and Bing indexing remain unconfirmed.

GA4 last reported **api-disabled** at 2026-12-17T13:32:08Z. Verify Analytics Data API enablement in the reporting project and the reporting identity’s property permissions before comparing sessions. The latest report and alert checks observed were at 2026-12-17T13:32:08Z. Delivery remains unconfirmed. No new jobs, subscriptions or spending changes were made.
