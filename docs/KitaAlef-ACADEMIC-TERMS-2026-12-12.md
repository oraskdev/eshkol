# Academic calendar search · 12 December 2026

The [calendar directory](https://kitaalef.com/calendars?on=2026-12-12&through=2026-12-13#calendar-directory) now finds events that overlap either end of a date range. Search for נוטרדאם to see two reading days between separate exam blocks. Opening the calendar and using its breadcrumb keeps both dates. Name and date filters work together. Clearing the form restores the unfiltered directory.

## Twelve new Hebrew calendars

These selected entries follow campus dates. The registrar or course timetable takes precedence for individual exams, program exceptions and subsequent changes.

- [אוניברסיטת קליפורניה בסן דייגו · פתיחת רבעונים ובחינות](https://kitaalef.com/calendars/ucsd-quarter-openings-2026-27) · 15 entries · [Official calendar](https://blink.ucsd.edu/instructors/resources/academic/calendars/2026.html)
- [אוניברסיטת קליפורניה באירוויין · ציונים וגיליונות רשמיים](https://kitaalef.com/calendars/uci-grade-and-transcript-dates-2026-27) · 15 entries · [Official calendar](https://www.reg.uci.edu/calendars/quarterly/2026-2027/quarterly26-27.html)
- [אוניברסיטת וירג׳יניה · ימי קריאה ותקופת ינואר](https://kitaalef.com/calendars/uva-reading-and-january-term-2026-27) · 14 entries · [Official calendar](https://registrar.virginia.edu/calendar/academic/2026-2027)
- [אוניברסיטת ג׳ורג׳יה · שינוי מערכת וימי לימוד מיוחדים](https://kitaalef.com/calendars/uga-course-changes-and-finals-2026-27) · 14 entries · [Official calendar](https://reg.uga.edu/calendars/academic-calendars/)
- [המכון הטכנולוגי של קליפורניה · שינוי קורסים ובחינות אמצע](https://kitaalef.com/calendars/caltech-term-add-drop-2026-27) · 14 entries · [Official calendar](https://catalog.caltech.edu/current/academic-calendar/)
- [אוניברסיטת המדינה של אריזונה · השוואת מסלולי לימוד קצרים ומלאים](https://kitaalef.com/calendars/asu-sessions-a-b-c-2026-27) · 15 entries · [Official calendar](https://registrar.asu.edu/academic-calendar)
- [נוטרדאם וסנט מרי׳ס · ימי קריאה ובחינות בלוח המשותף](https://kitaalef.com/calendars/notre-dame-saint-marys-reading-days-2026-27) · 15 entries · [Official calendar](https://registrar.nd.edu/assets/639168/2026_27yr.pdf)
- [אוניברסיטת סאסקס · שבועות חזרה והערכה](https://kitaalef.com/calendars/sussex-assessments-and-resits-2026-27) · 13 entries · [Official calendar](https://www.sussex.ac.uk/about/term-dates)
- [אוניברסיטת אבריסטווית׳ · קליטה, הוראה ובחינות בוויילס](https://kitaalef.com/calendars/aberystwyth-semester-overlap-2026-27) · 9 entries · [Official calendar](https://www.aber.ac.uk/en/about-us/dates-of-term/)
- [אוניברסיטת פורטסמות׳ · מועדי הערכה למתחילים בספטמבר](https://kitaalef.com/calendars/portsmouth-september-assessments-2026-27) · 14 entries · [Official calendar](https://www.port.ac.uk/about-us/key-dates)
- [רויאל הולוויי · תקופות לימודים וטקסי סיום](https://kitaalef.com/calendars/royal-holloway-terms-graduation-2026-27) · 5 entries · [Official calendar](https://www.royalholloway.ac.uk/about-us/more/term-dates/)
- [אוניברסיטת אקסטר · השוואת לימודים בקמפוס ולימודים מקוונים](https://kitaalef.com/calendars/exeter-campus-online-terms-2026-27) · 6 entries · [Official calendar](https://www.exeter.ac.uk/about/term-dates/)

## Verification

[Handoff PR](https://github.com/oraskdev/eshkol/pull/418) and [production PR](https://github.com/oraskdev/eshkol/pull/419) used regular merges. Render deployment `dep-dcembe7lk1mc73c35jj0` finished at 2026-12-12T15:34:46.783243Z. The public progress response matched `b210bf2bba5079b056bfee04c86bf929d8412acb`. [Handoff build and browser journeys](https://github.com/oraskdev/eshkol/actions/runs/48989152605/job/150679423668) and [production branch checks](https://github.com/oraskdev/eshkol/actions/runs/48990575024/job/150683917239) passed. TypeScript and 1,234 tests passed. Local browser tests used a disposable database and disabled the development cache to fit available workspace memory. The production build used the committed configuration.

- Checked all 149 rows against the official schedules, including 298 date endpoints. Verified live HTML, source links, page titles, day counts and inclusive intersections. Inspected 12 A4 browser prints for one-page fit, date columns, clipping and source notes.
- Tested 320, 390, 430, 768 and 1440 px on each calendar and the search form. Keyboard search, result navigation, return and eight malformed input cases passed. Automated accessibility checks found no violations in the tested controls and schedule tables. Also checked the English, Arabic and Russian calendar layout at 320 px.
- Verified the standalone manifest, service worker, offline fallback and reconnection on a mobile viewport. Guest and ordinary learner checks protected the national dashboard and export. Role-specific results came from the isolated test database.
- The sitemap index and its 15 children passed schema checks. Each new canonical appeared once in the calendar sitemap with the expected modification date. Date-filtered views had noindex and pointed to the clean canonical. Search indexing and new traffic for these URLs remain unconfirmed.

## Remaining work

Production accepted 288 of 300 calendar and institution pages and 2,457 of 50,000 worked exercises. The remaining gaps are 12 pages and 47,543 exercises. The release adds no exercise, worksheet or news credit.

The separate worksheet track has 5,563 distinct catalogue URLs. The age-matched source policy reports 1,216 of 2,548 eligible difficulty cells at ten or more, leaving 1,332. The four-level URL unions matched 637 of 637 eligible pairs. Of those, 328 have at least ten in the union. This inventory check does not establish individual print acceptance. General preschool assignments still require exact cohort review.

[Detailed receipts](../content/completion/academic-terms-live.json)

## Test limitations and recovery

The initial combined local browser run exhausted workspace memory. The final build passed the local checks in smaller groups and the independent production browser run completed in one pass. The Russian table headings wrap midword at 320 px. Hebrew schedule content remains in the original language. During the deployment switch the progress monitor received six HTTP 502 responses before the new revision matched. The homepage returned HTTP 200 after the switch.
