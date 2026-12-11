# Finding the next change in an academic calendar

From any selected day, a reader can jump to the first day when the active periods change. A period remains active through its published end date. At Queen Mary, January examinations include January 22. The link moves to January 23, when examinations are over, and the outlook shows January 25 as the next start. [Open the January examination calendar](https://kitaalef.com/calendars/queen-mary-study-and-examination-periods-2026-27?on=2027-01-22#calendar-outlook)

## New Hebrew schedules for 2026/27

- Queen Mary University of London lists eleven periods, including the December and January study days, examinations for second-semester and year-long modules, and the August resit period. Medicine and dentistry follow different schedules. [University calendar](https://www.qmul.ac.uk/about/calendar/)
- The University of Leicester lists three undergraduate terms and two semesters. On January 4 the second term begins while the first semester is still active. The university asks students to confirm dates with their department. [Term and semester dates](https://le.ac.uk/about/info/term-semester-dates)

## Production verification

Release `90ffa71df4dfd47c355e78e43bf8d9bb8c8c5c38` served both schedules. The sixteen Hebrew entries were checked against individual rows in the official university publications. Chromium printed each schedule on one A4 page. All 32 printed dates and both source links were verified. [Production merge](https://github.com/oraskdev/eshkol/pull/322)

On all 259 calendar pages, the offered next change matched the earliest future start or day after an end, when one existed. Every successive change on the two new calendars was checked until the final period expired. The keyboard journey and the JavaScript-disabled journey exercised the link in production. The latter covered Hebrew, English, Arabic and Russian. Layout checks covered 320, 390, 430, 768 and 1440 pixels. The automated article accessibility audits found zero violations in scope. The build and desktop, mobile and installed-app journeys passed. [Build and browser checks](https://github.com/oraskdev/eshkol/actions/runs/48731765555/job/149802537764)

Six live guest requests to national reports and exports required login. Classroom and national role checks, CSV access and small-group suppression ran in an isolated database. All fourteen content sitemaps, the language sitemap and the root index were checked. Date-filter pages point to their base calendar as canonical with a noindex directive. Google and Bing indexing remains unconfirmed.

The recent-news sitemap contained zero entries. Its latest RSS item was outside the 48-hour window. The base XML schema requires at least one URL.

## Accepted inventory

Calendar and institution pages rose from 257 to **259 of 300**. The public progress report returned 10,394 accepted public pages excluding news and 2,041 verified exercises. There are 41 calendar or institution pages and 47,959 verified exercises outstanding. Worksheet production belongs to its existing automation. Authenticated provider results and the remaining master requirements remain open.

[Detailed evidence](../content/completion/calendar-next-change-live.json)
