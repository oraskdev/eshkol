# Campus planning calendars and private AI reporting

Four Hebrew calendars cover registration during USC’s winter recess, the two spring withdrawal deadlines at Boston University, the Illinois winter and summer examination dates, and residence-hall closures at Pittsburgh. Each page identifies the student population to which the dates apply.

| Institution | Hebrew calendar | Official source |
| --- | --- | --- |
| University of Southern California | [Open calendar](https://kitaalef.com/calendars/usc-winter-registration-and-study-days-2026-27) | [Registrar or college catalogue](https://www.usc.edu/academic-calendar/) |
| Boston University | [Open calendar](https://kitaalef.com/calendars/boston-university-course-changes-and-study-period-2027) | [Registrar or college catalogue](https://www.bu.edu/reg/calendars/semester/) |
| University of Illinois Urbana-Champaign | [Open calendar](https://kitaalef.com/calendars/illinois-urbana-champaign-reading-and-exams-2026-27) | [Registrar or college catalogue](https://senate.illinois.edu/academic_calendars/2026-2027ac.pdf) |
| University of Pittsburgh | [Open calendar](https://kitaalef.com/calendars/pittsburgh-campus-residence-and-exams-2026-27) | [Registrar or college catalogue](https://www.registrar.pitt.edu/sites/default/files/assets/PDF/Academic%20Calendar%202026-2027_Apple.pdf) |

## Verified in production

Release `03cb00fa1c8daf0335dfddd424184faba3fb6f77` served all four pages. A separate check parsed each institution’s source and matched the start and end of all 40 periods. Each public page also served its clean canonical URL and appeared once in the calendar sitemap. Date-filtered pages pointed to the clean canonical and requested no indexing. Ranking and indexing by Google or Bing remain unverified. [Production merge](https://github.com/oraskdev/eshkol/pull/356)

Each calendar printed on one A4 page, with all 20 date cells inside the page and a working link to its official source in the PDF. Browser checks selected a date in the directory, followed it to the matching detail page and navigated to the matching rows by keyboard at 320, 390, 430, 768 and 1440 px. On mobile, the production service worker displayed the Hebrew offline page after disconnection and restored the calendar when the connection returned. Automated WCAG A/AA checks reported zero violations within all four articles.

The root sitemap, all fourteen content sitemaps and the language sitemap passed XML schema validation. Six national report and export requests by a guest required sign-in. An ordinary signed-in learner was also denied access to the national dashboard and the tested CSV export. Classroom and super-admin permissions were tested in an isolated database. The production build, browser journeys, TypeScript checks and all 1,168 tests passed. [Production CI](https://github.com/oraskdev/eshkol/actions/runs/48843080388/job/150188015650)

## Private AI status
The national panel now shows the most recent recorded OpenAI success independently of the latest metered ledger request across providers. The ledger entry shows its model, task and reservation time. The panel keeps the OpenAI success time unknown if no success is recorded. A regression test used different timestamps from two sources. An authenticated super-admin browser test verified the attribution and layout against an isolated database. An authenticated production super-admin view remains unverified.

## Remaining work

The accepted calendar and institution total rose from 267 to **271/300**. That leaves 29 pages in this category. The release reports **2,089/50,000** verified exercises and **10,412** accepted public pages excluding news. The worksheet coverage API reported 1,216 of 2,548 eligible difficulty cells at the minimum. Worksheet print acceptance and all-level URL union verification remain with the worksheet publishing track. Authenticated national production UI and provider-confirmed indexing remain unverified in this run.

[Machine-readable receipts](../content/completion/campus-planning-calendars-live.json)
