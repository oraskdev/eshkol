# UCD teaching and examination dates

The new University College Dublin calendar covers orientation and the teaching, revision, fieldwork and examination periods for 2026/27. The Academic Council splits spring teaching into two periods around a 14-day fieldwork or study interval. The calendar records the examination windows. Students should consult the course timetable for the day of an individual exam. [Public calendar](https://kitaalef.com/calendars/ucd-teaching-revision-and-exams-2026-27) · [UCD Academic Council schedule](https://www.ucd.ie/students/t4media/Academic_dates2026_27.pdf)

## What was verified

The duration column counts both published endpoints in UTC calendar days. A one-day deadline shows 1. These durations include weekends and public holidays. On production release `fa6af50341ebe0519eb26c6b44d3bfe40db5296b`, a separate date calculation matched all **2,403 displayed durations on 261 calendars**. The official UCD document matched all twelve period labels and date ranges. The A4 printout contained the twenty-four dates, twelve calculated durations and the official source link. [Production merge](https://github.com/oraskdev/eshkol/pull/337)

The calendar, directory filter and keyboard navigation were checked at 320, 390, 430, 768 and 1440 pixels. The duration heading and values remained available with JavaScript disabled in Hebrew, Arabic, English and Russian. Automated accessibility checks on the article found zero violations. All 1,158 tests, the production build and the desktop, mobile and installed-app journeys passed. [Build and browser checks](https://github.com/oraskdev/eshkol/actions/runs/48776404927/job/149953287102)

Guest requests to national reports and exports required sign-in. A signed-in ordinary learning account was also denied the national report and CSV. Classroom and super-admin permissions and suppression of small groups were verified against an isolated database. A production super-admin session remains unverified.

The new URL appears in the calendar sitemap. Date-filtered URLs identify the base calendar as canonical and carry a noindex directive. We checked all fourteen content sitemaps, the root index and the language sitemap. Search indexing at Google and Bing remains unconfirmed.

The recent-news sitemap was empty. Its latest RSS item was older than 48 hours and the base sitemap schema requires at least one entry.

## Visit measurement

On the live calendar directory at 390 px, a fresh browser issued zero page-view requests before consent, one after opting in and zero after switching back to essential cookies and reloading. The test intercepted measurement requests before they reached the server. The read-only request for aggregate visitor data for December 4–10 was blocked by the database’s existing external-access restriction. Actual visitor volume and the cause of the reported dashboard zero remain unverified.

## Accepted inventory

Calendar and institution pages increased from 260 to **261/300**, leaving 39. The verified exercise count is 2,065/50,000, with 47,935 remaining. The library reports 10,402 accepted public pages excluding news, including 2,020 lessons. It also reports 2,238 guides, 1,012 detailed explanations and 301 tools or games. The worksheet track independently owns print acceptance and its per-cohort coverage target. Its API lists 1,216 of 2,548 eligible difficulty cells at ten or more.

[Verification receipts](../content/completion/period-durations-live.json)
