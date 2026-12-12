# University calendars and date ranges

Five new Hebrew calendars contain 69 entries checked against six official schedules for 2026/27. The dates refer to each campus’s local calendar. They cover selected periods and exceptions. Consult the registrar for course-specific changes.

- [אוניברסיטת פנסילבניה · בחירת קורסים וימי קריאה](https://kitaalef.com/calendars/upenn-course-selection-and-reading-days-2026-27) · 15 entries · [Official calendar](https://almanac.upenn.edu/penn-academic-calendar)
- [פן סטייט · דיווח על חפיפה בבחינות ומועדי הסיום](https://kitaalef.com/calendars/penn-state-exam-conflicts-2026-27) · 13 entries · [Official calendar](https://www.registrar.psu.edu/academic-calendars/2026-27.cfm)
- [ויסקונסין–מדיסון · ימי הכנה והפסקה בבחינות](https://kitaalef.com/calendars/uw-madison-study-and-exam-days-2026-27) · 14 entries · [Official calendar](https://secfac.wisc.edu/academic-calendar/)
- [אוניברסיטת טקסס באוסטין · מעונות, רישום ובחינות](https://kitaalef.com/calendars/ut-austin-residence-and-registration-2026-27) · 15 entries · [Official calendar](https://registrar.utexas.edu/calendars/26-27)
- [אוניברסיטת רייס · הפסקות הוראה ובחינות לתואר ראשון](https://kitaalef.com/calendars/rice-undergraduate-exam-preparation-2026-27) · 12 entries · [Official calendar](https://registrar.rice.edu/calendars/fall-semester-2026) · [Spring](https://registrar.rice.edu/calendars/spring-semester-2027)

## Date ranges

A second, optional date on each calendar displays the portions of events that overlap a requested range. It counts each covered day once, including the last day. For example, [March 6–8 at Penn State](https://kitaalef.com/calendars/penn-state-exam-conflicts-2026-27?on=2027-03-06&through=2027-03-08#calendar-outlook) includes both the exam conflict filing period and spring break. The overlap on March 7 counts once, giving three covered days. A day with no entry is not proof of a campus closure or a free day.

The national review list sorts calendars without any current or upcoming entry by the end of the last period. An isolated authenticated test compared every calendar and official source link with the inventory. Live guest and ordinary learner checks denied national dashboard and export access. A production super-admin session remains unverified.

## Production verification

[Production merge](https://github.com/oraskdev/eshkol/pull/404) deployed as `8b2fd511b8242bc4e1223941b4fb9dbfa5729a18` at 2026-12-12T10:28:11.313847Z on Render deployment `dep-dcehrf5bedkc73br3ok0`. All 1,215 tests, TypeScript, production builds, desktop, mobile and installed-app journeys passed. [Handoff CI](https://github.com/oraskdev/eshkol/actions/runs/48960472590/job/150588276425) · [Production CI](https://github.com/oraskdev/eshkol/actions/runs/48961727833/job/150592248763) · [Range tests](../tests/calendar-directory.test.ts)

All five pages passed browser checks at 320, 390, 430, 768 and 1440 px. The controls also passed 320 px checks in English, Arabic and Russian. The university descriptions are in Hebrew. Keyboard submission, clipped dates, row links, overlapping days, invalid input, single days, offline fallback and online restoration were tested. The five audited calendar sections returned no automated WCAG A/AA violations. Each A4 print retained the source note and all listed rows on one page. Regression checks reverified two existing protected lessons, their 24 answers, previews and 16 QR footers. No new exercises are counted.

The fourteen content sitemaps, language map and root index passed validation. Each new URL appears once in the calendar sitemap with its publication date. Selected ranges have a canonical base URL and a noindex directive. Actual Google and Bing indexing and any lift in visits are unconfirmed.

## Remaining work

Calendar pages increased from 271 to **276 of 300**. There are 24 left. Production reports 10,417 public pages excluding news and 2,361 worked exercises with 47,639 remaining. The separate worksheet track retains the 1,332 eligible difficulty cells below ten. GA4, provider delivery and live privileged acceptance remain open.

[Detailed receipts](../content/completion/calendar-ranges-live.json)
