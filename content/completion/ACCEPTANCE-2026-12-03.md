# KitaAlef release acceptance · 3 December 2026

Render served commit `ff3fd0248f67e794e9d464837e972dc0d96a325f` and independently crawled every one of its **514 distinct public canonical URLs** at 22:26 Israel time. The previous production baseline was 486. Both pull requests were merged without replacing existing URLs or classroom data. [First release](https://github.com/oraskdev/eshkol/pull/15) · [Second release](https://github.com/oraskdev/eshkol/pull/16)

| Requirement | Live | Remaining |
|---|---:|---:|
| Magazine guide URLs | 254 | 246 additional URLs |
| Substantial guide editions individually verified in these releases | 7 | 247 existing guides still require assessment or expansion, plus 246 new guides |
| Lessons | 60 | 440 |
| Standalone printables | 50 | 950 |
| Tools and games | 100, including 30 games | 0 against the numerical targets |
| Calendar pages | 9 | 91 |
| Verified academic institutions | 56 | 0 |
| Healthy registered news endpoints with a success in the preceding 48 hours | 94 of 109 | 6 |
| Distinct public canonical URLs | 514 | 1,686 |
| Distinct public URLs excluding news | 511 | 1,689 against the conservative acceptance counter |
| Assessed search intent groups and associated phrases | 824 and 4,739 | 0 unassessed. 48 groups have a verified canonical destination. |

The two releases added 8 lessons, 16 printable worksheets, two original guides and two sourced academic calendars. Five existing guides were expanded at their original addresses. The worksheets contain 48 original tasks with answers and explanations. The institution directory cites the Israeli Council for Higher Education. The two Tel Aviv University calendars cite separate official annual tables. Ninety additional publisher endpoints were individually checked, of which 19 are Israeli. Sensitive and unverified news candidates remain held. [Live learning](https://kitaalef.com/learn/sound-endings) · [Printable](https://kitaalef.com/worksheets/delivery-grid-stop) · [Expanded guide](https://kitaalef.com/magazine/units-formula) · [Calendar](https://kitaalef.com/calendars/tau-5787) · [Directory](https://kitaalef.com/calendars#council-directory)

All 195 local tests passed, as did the production build and TypeScript checks. All 50 worksheet and 6 studio PDFs rendered successfully. Checks covered the footer and QR code on 112 pages. Unsigned and cross-account file requests returned HTTP 403. The staging crawl reached all 514 pages, found no duplicate titles, descriptions or page bodies, and validated 15 XML documents. The release worker independently checked production sitemap categories, page responses, robots directives and self-canonical URLs. Google and Bing index membership requires separate property data. [Submission index](https://kitaalef.com/sitemap.xml) · [Production progress](https://kitaalef.com/api/editorial/progress)

The shared evidence directory contains actual 390px and 1440px production screenshots of the homepage, kindergarten, teacher and student centres, a worksheet, magazine guide, news article, calendar and contextual registration dialog. These captures were taken on the first release immediately before the second release switched traffic. The standalone app-window journey passed. The managed browser disabled PWA installation. The separate production-capture GitHub job stopped before its first step. Installed PWA acceptance remains open. [Capture workflow](https://github.com/oraskdev/eshkol/actions/runs/47191542345)

The recurring editorial task fired at 22:10 Israel time. Its next scheduled invocation is 04:10 on 4 December, and runs recur at six-hour intervals. Render separately confirmed publication of the two guide expansions and the final 514-URL crawl. Future publications are counted after an eligible release is verified. [Public progress](https://kitaalef.com/api/editorial/progress)

Paid external editorial API usage was zero. This work added no Render services. Existing hosting uses a Starter web instance with a 1 GB disk and Basic-256 MB PostgreSQL with 15 GB storage. Actual Render invoices, scheduled task charges and learner-AI charges were unavailable. The editorial worker makes no billable model calls. New paid execution requires priced reservations and a configured cap. [Render pricing](https://render.com/pricing)

Machine-readable evidence and the next batch are in this directory. Source, answer-check and screenshot files from these releases are available in the originating Cloud workspace under `/workspace/shared/downloads/KitaAlef-completion`.
