# Four university exam calendars for 2026/27

The Hebrew calendar directory now includes four university schedules with 36 dated periods. UCLA lists common finals separately from the following exam week. Washington shows how the full summer quarter overlaps the shorter A and B terms. Cornell distinguishes the start of winter term from the first day of instruction. Yale College identifies the two weekends on which no finals take place during its reading and examination periods.

| Institution | Hebrew calendar | Official source |
| --- | --- | --- |
| UCLA | [Open calendar](https://kitaalef.com/calendars/ucla-instruction-and-common-finals-2026-27) | [Registrar or college catalogue](https://registrar.ucla.edu/calendars/annual-academic-calendar) |
| University of Washington | [Open calendar](https://kitaalef.com/calendars/washington-quarter-exams-and-summer-sessions-2026-27) | [Registrar or college catalogue](https://www.washington.edu/students/reg/2627cal.html) |
| Cornell University | [Open calendar](https://kitaalef.com/calendars/cornell-study-days-and-winter-session-2026-27) | [Registrar or college catalogue](https://registrar.cornell.edu/calendars-exams/academic-calendar) |
| Yale College | [Open calendar](https://kitaalef.com/calendars/yale-college-reading-days-and-finals-2026-27) | [Registrar or college catalogue](https://catalog.yale.edu/ycps/calendar/) |

## Verified in production

Release `84b37bb22d22d818f5feddb4bc97ecd9df584352` served all four pages. A separate check parsed each institution’s source and matched the start and end of all 36 periods. Each public page also served its clean canonical URL and appeared once in the calendar sitemap. Date-filtered pages pointed to the clean canonical and requested no indexing. Ranking and indexing by Google or Bing remain unverified. [Production merge](https://github.com/oraskdev/eshkol/pull/347)

Each calendar printed on one A4 page, with all 18 date cells inside the page and a working link to its official source in the PDF. Browser checks selected a date in the directory, followed it to the matching detail page and navigated to the matching rows by keyboard at 320, 390, 430, 768 and 1440 px. Automated WCAG A/AA checks reported zero violations within the four articles.

The root sitemap, all fourteen content sitemaps and the language sitemap passed XML schema validation. Six national report and export requests by a guest required sign-in. An ordinary signed-in learner was also denied access to the national dashboard and the tested CSV export. Classroom and super-admin permissions were tested in an isolated database. The production build, browser journeys, TypeScript checks and all 1,165 unit tests passed. [Production CI](https://github.com/oraskdev/eshkol/actions/runs/48810455397/job/150072124442)

## Remaining work

The accepted calendar and institution total rose from 261 to **265/300**. That leaves 35 pages in this category. The release reports **2,073/50,000** verified exercises and **10,406** accepted public pages excluding news. The worksheet coverage API reported 1,216 of 2,548 eligible difficulty cells at the minimum. Worksheet print acceptance and all-level URL union verification remain with the worksheet publishing track. Authenticated national production UI and provider-confirmed indexing remain unverified in this run.

[Machine-readable receipts](../content/completion/four-university-calendars-live.json)
