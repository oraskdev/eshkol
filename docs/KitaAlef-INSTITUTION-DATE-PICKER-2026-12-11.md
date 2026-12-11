# Choosing a date on an institution calendar

A reader can now enter a date on the institution page and submit with the keyboard. The same calendar shows which periods include that date and which period starts next. The form preserves the language of the page. The printed schedule includes the complete list of dates. [Try the Southampton calendar](https://kitaalef.com/calendars/southampton-terms-and-student-vacations-2026-27?on=2027-01-10#calendar-outlook)

## Two new Hebrew calendars for 2026/27

- Southampton distinguishes the two semesters from teaching terms and student vacations. From January 4 to 23 the spring teaching term overlaps the first semester. The eight entries were matched by name and date to the university schedule. [Official term dates](https://www.southampton.ac.uk/about/term-dates)
- St Andrews distinguishes independent study, revision and examination weeks in Martinmas and Candlemas. The event names and week starts were checked against the published table. Week ends were cross-checked against the university’s downloadable calendar. Students need their individual timetables for examination appointments. [Official semester dates](https://www.st-andrews.ac.uk/semester-dates/2026-2027/)

## Release checks

Production served `37151b98a233dd3e6e9cc8ab1217c3612c5fee45`. The browser produced two single-page A4 schedules with clickable source links. All 34 printed date cells matched the source dates. All 257 institutional calendars exposed a date form and showed the applicable periods. The two new forms were used in Chromium. A separate run disabled JavaScript and submitted and reset a date in Hebrew, English, Arabic and Russian. The date and URL changed together and keyboard links led to the corresponding table rows. [Production merge](https://github.com/oraskdev/eshkol/pull/319)

Chromium checks covered widths of 320, 390, 430, 768 and 1440 pixels. The two article audits found zero automated WCAG A/AA violations in scope. The production build and desktop, mobile and installed-app journeys passed. The six live guest requests to national report and export routes required login. The classroom and national role checks, CSV access and small-group suppression ran against an isolated database. [Build and browser checks](https://github.com/oraskdev/eshkol/actions/runs/48723885705/job/149776607762)

All fourteen content sitemaps, the language sitemap and the root index were checked. Filtered dates carry a noindex directive and point to the base calendar as canonical. Google and Bing indexing has not been confirmed.

The recent-news sitemap contained zero entries. Its latest RSS item was outside the 48-hour window. The base XML schema requires at least one URL.

## Accepted inventory

Calendar and institution pages rose from 255 to **257 of 300**. The public progress report returned 10,392 accepted public pages excluding news and 2,041 verified exercises. There are 43 calendar or institution pages and 47,959 verified exercises outstanding. Worksheet production belongs to its existing automation. Authenticated provider results and the remaining master requirements remain open.

[Detailed evidence](../content/completion/institution-date-picker-live.json)
