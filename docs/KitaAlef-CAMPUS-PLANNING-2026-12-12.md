# Calendar planning and coverage · 12 December 2026

[Try the date planner](https://kitaalef.com/calendars/york-university-undergraduate-exams-2026-27?on=2026-12-07&through=2026-12-12#calendar-outlook). December 7 has no listed event in this example. Expand the list and select the date to check it across all calendars. Classes or exams can take place on days omitted from a selected schedule.

The live catalogue contains 300 unique titles, canonical URLs and sets of dates. The inventory check compared all 2,885 labeled date rows, source links and year captions to the release. Four older Rothberg titles now include their academic years. A preparatory program caption also had the previous year and was corrected from the existing scope and dates. The Rothberg site returned an error during review, so those four source documents were not reverified. Earlier pages receive no new content credit.

## Twelve new Hebrew calendars

These selected entries follow campus dates. The registrar or course timetable takes precedence for individual exams, program exceptions and subsequent changes.

- [אוניברסיטת יורק בטורונטו · שבועות קריאה ולוחות בחינות](https://kitaalef.com/calendars/york-university-undergraduate-exams-2026-27) · 12 entries · [Official calendar](https://registrar.yorku.ca/enrol/dates/2026-2027/fall-winter)
- [אוניברסיטת ווטרלו · בחינות בקמפוס לקורסים מקוונים ופרסום ציונים](https://kitaalef.com/calendars/waterloo-quest-and-online-exams-2026-27) · 13 entries · [Official calendar](https://uwaterloo.ca/important-dates/undergraduate)
- [וירג׳יניה טק · לימודי חורף בין שני סמסטרים](https://kitaalef.com/calendars/virginia-tech-winter-session-2026-27) · 15 entries · [Official calendar](https://www.registrar.vt.edu/dates-deadlines/academic-calendar/2026-2027.html)
- [אוניברסיטת פלורידה · ימי הכנה, טקסים ועדכון זכאות](https://kitaalef.com/calendars/florida-one-uf-graduation-2026-27) · 14 entries · [Official calendar](https://catalog.ufl.edu/UGRD/dates-deadlines/2026-2027/)
- [אוניברסיטת קנזס · בחירת שיטת הערכה וימי הכנה](https://kitaalef.com/calendars/kansas-credit-options-stop-days-2026-27) · 15 entries · [Official calendar](https://registrar.ku.edu/fall-2026-academic-calendar) · [Spring](https://registrar.ku.edu/spring-2027-academic-calendar)
- [טקסס איי אנד אם · ימי קריאה, רישום מוקדם ושינויי מערכת](https://kitaalef.com/calendars/texas-am-reading-and-preregistration-2026-27) · 15 entries · [Official calendar](https://catalog.tamu.edu/undergraduate/academic-calendar/)
- [טקסס טק · מעבר למעונות ופינוי בסוף הסמסטר](https://kitaalef.com/calendars/texas-tech-residence-moves-2026-27) · 15 entries · [Official calendar](https://www.depts.ttu.edu/officialpublications/calendar/26-27_cal_detailed.php)
- [אוניברסיטת פרינסטון · עבודה עצמאית ובחירת תחום התמחות](https://kitaalef.com/calendars/princeton-independent-work-and-majors-2026-27) · 14 entries · [Official calendar](https://registrar.princeton.edu/academic-calendar-and-deadlines)
- [מכללת סמית׳ · רישום לקורסים ותקופת הביניים בינואר](https://kitaalef.com/calendars/smith-college-workday-interterm-2026-27) · 15 entries · [Official calendar](https://www.smith.edu/academics/academic-calendar)
- [בוסטון קולג׳ · מועדי קורסים של חצי סמסטר](https://kitaalef.com/calendars/boston-college-half-term-courses-2026-27) · 12 entries · [Official calendar](https://www.bc.edu/bc-web/offices/student-services/registrar/academic-calendar.html)
- [קרנגי מלון · מועדי קורסים קצרים במכללת היינץ](https://kitaalef.com/calendars/carnegie-mellon-heinz-mini-courses-2026-27) · 14 entries · [Official calendar](https://www.heinz.cmu.edu/heinz-shared/_files/img/current-students/heinz-college-academic-calendar-summary-2026-2027.pdf)
- [אוניברסיטת אורגון · רשימות המתנה וגיליונות ציונים](https://kitaalef.com/calendars/oregon-winter-waitlist-and-transcripts-2026-27) · 14 entries · [Official calendar](https://registrar.uoregon.edu/dates-deadlines/academic)

## Verification

[Handoff PR](https://github.com/oraskdev/eshkol/pull/421) and [production PR](https://github.com/oraskdev/eshkol/pull/422) used regular merges. Render deployment `dep-dcen6i0jo6nc73c8mpd0` finished at 2026-12-12T16:33:29.50288Z. The public progress response matched `64479bd199dbc2b63eee12cd69afa2aa51933628`. [Handoff build and browser journeys](https://github.com/oraskdev/eshkol/actions/runs/48995068424/job/150698195539) and [production branch checks](https://github.com/oraskdev/eshkol/actions/runs/48996461267/job/150702718499) passed. TypeScript and 1,237 tests passed. Local browser tests used a disposable database and disabled the development cache to fit available workspace memory. The production build used the committed configuration.

- Checked all 168 rows against the official schedules, including 336 date endpoints from 13 sources. Verified live HTML, source links, page titles, day counts and inclusive intersections. Inspected 12 A4 browser prints for one-page fit, date columns, clipping and source notes.
- Tested 320, 390, 430, 768 and 1440 px on each calendar and the search form. Keyboard search, result navigation, return and eight malformed input cases passed. Automated accessibility checks found no violations in the tested controls and schedule tables. Also checked the English, Arabic and Russian calendar layout at 320 px.
- Verified the standalone manifest, service worker, offline fallback and reconnection on a mobile viewport. Guest and ordinary learner checks protected the national dashboard and export. Role-specific results came from the isolated test database.
- The sitemap index and its 15 children passed schema checks. Each new canonical appeared once in the calendar sitemap with the expected modification date. Date-filtered views had noindex and pointed to the clean canonical. Search indexing and new traffic for these URLs remain unconfirmed.

The initial print run separated the Oregon source note from its table. The updated print spacing and shorter introduction kept them together on one page. The test harness also counted a year in the introduction and reused a closed page for a link assertion. Both checks were corrected and rerun. Temporary build files triggered the local storage safeguard. Clearing the disposable cache restored the tests without changing thresholds.

The live verifier initially applied the page indexing check to the progress API and expected two Virginia entries for a range containing three. The corrected run checked robots directives on the public calendar HTML and included the December 8 end of teaching. During the Render switch the progress endpoint returned seven HTTP 502 responses. The homepage recovered to HTTP 200 and the public revision matched before the inventory audit.

## Remaining work

Production accepted 300 of 300 calendar and institution pages and 2,457 of 50,000 worked exercises. The remaining gaps are 0 pages and 47,543 exercises. The release adds no exercise, worksheet or news credit.

The separate worksheet track has 5,563 distinct catalogue URLs. The age-matched source policy reports 1,216 of 2,548 eligible difficulty cells at ten or more, leaving 1,332. The four-level URL unions matched 637 of 637 eligible pairs. Of those, 328 have at least ten in the union. This inventory check does not establish individual print acceptance. General preschool assignments still require exact cohort review.

[Detailed receipts](../content/completion/campus-planning-live.json)
