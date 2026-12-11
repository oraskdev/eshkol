# MIT and Duke academic calendars for 2026/27

The MIT calendar follows January independent activities, half-term courses and the split May exam period. May 14 and May 17–19 appear as separate entries so a student planning travel can see the weekend gap. Duke’s calendar lets undergraduates and graduate students compare when their reading periods begin. Both groups finish on April 25 and finals start April 26.

| Institution | Hebrew calendar | Official source |
| --- | --- | --- |
| Massachusetts Institute of Technology | [Open calendar](https://kitaalef.com/calendars/mit-january-activities-and-half-term-exams-2026-27) | [Registrar or college catalogue](https://registrar.mit.edu/calendar) |
| Duke University | [Open calendar](https://kitaalef.com/calendars/duke-reading-periods-and-spring-registration-2026-27) | [Registrar or college catalogue](https://registrar.duke.edu/2026-2027-academic-calendar/) |

## Verified in production

Release `1c6dade7fc1281da8848958de6071a456f14a2a0` served both pages. A separate check parsed each institution’s source and matched the start and end of all 20 periods. Each public page also served its clean canonical URL and appeared once in the calendar sitemap. Date-filtered pages pointed to the clean canonical and requested no indexing. Ranking and indexing by Google or Bing remain unverified. [Production merge](https://github.com/oraskdev/eshkol/pull/353)

Each calendar printed on one A4 page, with all 20 date cells inside the page and a working link to its official source in the PDF. Browser checks selected a date in the directory, followed it to the matching detail page and navigated to the matching rows by keyboard at 320, 390, 430, 768 and 1440 px. On mobile, the production service worker displayed the Hebrew offline page after disconnection and restored the calendar when the connection returned. Automated WCAG A/AA checks reported zero violations within both articles.

The root sitemap, all fourteen content sitemaps and the language sitemap passed XML schema validation. Six national report and export requests by a guest required sign-in. An ordinary signed-in learner was also denied access to the national dashboard and the tested CSV export. Classroom and super-admin permissions were tested in an isolated database. The production build, browser journeys, TypeScript checks and all 1,166 tests passed. [Production CI](https://github.com/oraskdev/eshkol/actions/runs/48831593371/job/150147157085)

## Remaining work

The accepted calendar and institution total rose from 265 to **267/300**. That leaves 33 pages in this category. The release reports **2,089/50,000** verified exercises and **10,408** accepted public pages excluding news. The worksheet coverage API reported 1,216 of 2,548 eligible difficulty cells at the minimum. Worksheet print acceptance and all-level URL union verification remain with the worksheet publishing track. Authenticated national production UI and provider-confirmed indexing remain unverified in this run.

[Machine-readable receipts](../content/completion/mit-duke-calendars-live.json)
