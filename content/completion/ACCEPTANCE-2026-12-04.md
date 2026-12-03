# KitaAlef production acceptance and review

Snapshot taken 04 December 2026, 00:13 IST. Production release `f994dc3c12e1df47027aa4c2a6d3d1e7a7338987` is running on the existing Render service. The approved product scope remains open. The publishing and verification records below distinguish reviewed material from catalogue totals.

## Product acceptance

| Requirement | Verified in production | Target | Remaining |
|---|---:|---:|---:|
| Substantial magazine editions with visible review evidence | 108 | 500 | 392 |
| All magazine article URLs | 285 | 500 | 215 |
| Lessons | 84 | 500 | 416 |
| Standalone printable worksheets | 86 | 1,000 | 914 |
| Tools and games combined | 100 | 100 | 0 |
| Games included above | 30 | 30 | 0 |
| Calendars | 57 | 100 | 43 |
| Academic institutions | 56 | 40 | 0 |
| Recently healthy news sources | 104 | 100 | 0 |
| Distinct public canonical pages excluding news | 650 | 2,200 | 1,550 |
| Assessed search intents | 824 | 824 | 0 |
| Phrases covered by those assessments | 4,739 | 4,739 | 0 |

The snapshot includes 653 distinct public canonical URLs across all categories. 177 magazine articles still need evidence of substantial editorial depth. 64 assessed intent groups currently have a mapped canonical. The assessment ledger retains the decision and supplied variants for every group.

## Deployed work

Production pull requests 17–27 preserved the public domain, existing public URLs, private classroom routes and sign-in system. Institutional and municipal calendars now include source documents, academic years, programme boundaries and planning exceptions. Examples include early dismissal in Jerusalem, separate campus and remote meetings in teacher training, laboratory rotations at Weizmann, and student-exchange deadlines at Reichman.

New Hebrew material spans illustrated preschool path tracing, composition of rhythms, Simpson’s paradox, pixel run lengths, hourglass events and multi-stage matrices. Existing holiday articles gained full workshops with worked classroom examples. Grammar materials that referenced missing pictures were replaced on their original worksheet URLs with self-contained editorial corrections. Hebrew print text now uses bidirectional layout, including mixed Hebrew and numbers.

Anonymous readers can see the directions and first panel of an illustrated worksheet. Protected print files include the complete activity, its source material, and a separate explained answer sheet. Downloads use account-bound tickets. Existing tests also cover contextual sign-in and resumption, private classroom access and standalone app navigation.

## Recent production examples

- [Preschool path lesson](https://kitaalef.com/learn/path-endpoints) and [illustrated worksheet](https://kitaalef.com/worksheets/trace-the-two-ends)
- [Simpson’s paradox](https://kitaalef.com/learn/simpson-aggregation) and [equal case-mix exercise](https://kitaalef.com/worksheets/shared-case-mix)
- [Classroom rhythm lesson](https://kitaalef.com/learn/rhythm-phase) and [rhythm score](https://kitaalef.com/worksheets/rhythm-overlap-score)
- [Hanukkah shadow-theatre workshop](https://kitaalef.com/magazine/hanukkah-shadows) and [Passover question workshop](https://kitaalef.com/magazine/passover-questions)
- [Hebrew grammar](https://kitaalef.com/learn/singular-plural-agreement) and [edited printable](https://kitaalef.com/worksheets/singular-plural-agreement-activity-f6f900701)
- [Rosh HaAyin after-school calendar](https://kitaalef.com/calendars/rosh-haayin-aftercare-5787), [Weizmann](https://kitaalef.com/calendars/weizmann-5787) and [Levinsky-Wingate](https://kitaalef.com/calendars/levinsky-wingate-5787)

## Sitemaps and discoverability

A separate full-site crawl at 2026-12-03T22:13:15.347257+00:00 found 653 unique URLs and 654 sitemap listings. Every listed URL returned HTTP 200, was indexable and self-canonical, and could be reached through a link path from the homepage. No duplicate titles, descriptions, exact body duplicates or near-identical visible pages were detected by that crawl. The same news article appeared in its editorial and recent-news maps as intended. The inventory CSV, XML snapshots, schema validation and timestamped audit are in this packet.

The submission index is https://kitaalef.com/sitemap.xml. All 15 XML documents passed schema validation. Bing previously returned HTTP 202 for the owner-authorized batch of 100 IndexNow URLs. Search Console and Bing property reports were unavailable for verification of indexing, impressions or rankings.

| Category sitemap | Listings in checked snapshot |
|---|---:|
| https://kitaalef.com/sitemaps/site.xml | 23 |
| https://kitaalef.com/sitemaps/learning.xml | 85 |
| https://kitaalef.com/sitemaps/worksheets.xml | 87 |
| https://kitaalef.com/sitemaps/kindergarten.xml | 1 |
| https://kitaalef.com/sitemaps/teachers.xml | 7 |
| https://kitaalef.com/sitemaps/parents.xml | 1 |
| https://kitaalef.com/sitemaps/students.xml | 1 |
| https://kitaalef.com/sitemaps/exams.xml | 2 |
| https://kitaalef.com/sitemaps/games.xml | 31 |
| https://kitaalef.com/sitemaps/tools.xml | 72 |
| https://kitaalef.com/sitemaps/calendar.xml | 57 |
| https://kitaalef.com/sitemaps/magazine.xml | 285 |
| https://kitaalef.com/sitemaps/news.xml | 1 |
| https://kitaalef.com/sitemaps/recent-news.xml | 1 |

## Execution and operating costs

Render’s publisher has live receipts for 14 reviewed database-backed lessons and 16 actual two-page printables. These are included in the catalogue totals. Dedicated guide revisions have 96 publication receipts. The separate news process completed its latest recorded cycle at 2026-12-03T22:13:09.251Z. The endpoint reported 120 registered sources and 104 healthy sources. A healthy feed records successful retrieval. Each news item still has its own publication checks.

The editorial ledger reported USD 0.550471 metered across 650 requests and USD 0.080916 in unsettled reservations. Both content tracks reserve a worst-case charge atomically before a paid call. The release uses an $8 UTC-day cap and $35 campaign cap shared by the authoring processes. Existing Render and database invoice totals, learner-AI consumption and final provider invoices were unavailable. Existing hosting was reused.

Working copies, failed checks and completed publications persist in PostgreSQL. The separately scheduled editorial job was confirmed enabled every six hours (04:10, 10:10, 16:10 and 22:10 Israel time). It reconciles GitHub and production, researches the remaining calendar and editorial gaps, and records the next batch. Supplementary worksheets can be published against an already completed lesson. The owner’s stopping condition remains all mandatory acceptance criteria.

## Verification and outstanding evidence

- The final production build and TypeScript checks passed. All 201 tests across 11 suites passed in an isolated environment.
- Rendered 70 static worksheets and six studio files. Verified 152 page footers and QR codes across their actual PDFs. Unsigned and cross-account download requests each returned 403. Runtime-created papers carry separate per-file rendering receipts, and reviewed samples were checked through production pages.
- The ZIP includes 18 production screenshots at 390px and 1440px. They cover the homepage, kindergarten, teacher and student centers, worksheet detail, magazine, news, calendar and dismissible registration. The tracing worksheet includes an actual illustration, and the logo evidence records pixel transparency in the derived assets.
- Standalone-window browser flows, session recovery and offline fallback passed. An installed-device screenshot remains open. The available browser reported kWebAppDisabled, and GitHub Actions reported an account billing lock before the alternative capture job could start.
- Public routes briefly returned 502 during a Render deployment restart. The full production crawl followed the rollout. Public technical discoverability, paid-provider receipts, search-engine index membership, and actual hosting invoices are separate measurements.

## Handoff evidence

[Deployed Git revision](https://github.com/oraskdev/eshkol/commit/f994dc3c12e1df47027aa4c2a6d3d1e7a7338987) · [Live progress and spending](https://kitaalef.com/api/editorial/progress) · [Machine-readable tracker](https://github.com/oraskdev/eshkol/blob/kitaalef-v2-handoff/content/completion/state.json)
