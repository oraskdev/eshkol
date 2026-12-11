# Selected dates in the academic calendar directory

On December 11 the directory began carrying the selected date into each calendar result. The detail page lists every period active that day, links to the matching rows, and keeps the date when the reader returns to the directory. This helps a student see, for example, that a January examination window overlaps the semester. [Try Nottingham on January 18](https://kitaalef.com/calendars/nottingham-terms-and-exam-windows-2026-27?on=2027-01-18)

## New 2026/27 schedules

| University | Scope | Official dates |
| --- | --- | --- |
| Nottingham | Ten teaching, semester, holiday and examination periods | [Key dates](https://www.nottingham.ac.uk/about/keydates/index.aspx) |
| Liverpool | Eight periods, including February-entry teaching and the September-entry taught postgraduate dissertation | [Term dates](https://www.liverpool.ac.uk/term-dates/) |
| Cardiff | Eight provisional periods for modular undergraduate programmes. Some programmes follow different dates. | [Semester dates](https://www.cardiff.ac.uk/public-information/corporate-information/semester-dates) |

## Production verification

Release `8ec90e560f0c52610b6a082c97b0cd94f8143b4e` served the new pages. An independent comparison matched all 26 period ranges to the university sources. Three one-page A4 prints contained all 52 expected date cells and clickable official sources. The directory and all 255 calendar outlooks were checked against their published period data.

Chromium checks covered keyboard navigation and fit at 320, 390, 430, 768 and 1440 pixels. Automated article accessibility checks found zero WCAG A/AA violations in their scope. Selected, boundary, invalid, repeated and leap-day inputs were exercised along with English, Arabic and Russian navigation. The production build and desktop, mobile and installed app journeys passed. [Build and browsing checks](https://github.com/oraskdev/eshkol/actions/runs/48716654594)

Production required sign-in for the six national analytics and export requests tested. The classroom and super-admin checks ran in an isolated database, including CSV access and suppression of low-count private groups. The sitemap receipts cover all fourteen content maps, the root index and languages. The recent-news map was empty. Its newest RSS item was older than 48 hours, and the base sitemap schema requires at least one entry. Date-filter URLs point to the clean canonical and have a noindex directive. Google and Bing indexing is unconfirmed.

## Completion tracker

The accepted inventory includes **255/300 calendar and institution pages**, 10,390 useful public pages excluding news, and 2,041/50,000 verified exercises. The remaining shortfalls are 45 calendar and institution pages and 47,959 exercises. This release added three calendar pages. Worksheet acceptance remains with its publication track. Authenticated production analytics, provider indexing and the remaining master requirements stay open.

[Product change](https://github.com/oraskdev/eshkol/pull/315) · [Production merge](https://github.com/oraskdev/eshkol/pull/316) · [Detailed receipts](../content/completion/selected-calendar-day-live.json)
