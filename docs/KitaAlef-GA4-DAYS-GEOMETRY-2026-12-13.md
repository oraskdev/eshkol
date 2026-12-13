# Completed Google Analytics dates and rectangle practice

Render served `63c26ee93e4a2a3fd12abeda298bddc5e61b3f3c` at 2026-12-13T11:43:04.744Z. [Development PR](https://github.com/oraskdev/eshkol/pull/473) · [Release PR](https://github.com/oraskdev/eshkol/pull/474) · [Receipts](../content/completion/ga4-days-geometry-live.json)

## Lesson titles and academic calendars

Six Arabic lessons and four Hebrew lessons now name the topic or question directly and describe a concrete example from the lesson. The Hebrew University [2026–27](https://kitaalef.com/calendars/huji-5787) and [2027–28](https://kitaalef.com/calendars/huji-5788) calendars display both Gregorian and Hebrew years and link to one another. The source site returned error documents during review. No academic dates or source verification dates were changed.

The twelve public pages returned 200 with their previous canonical URLs. Each has a matching heading, title and Open Graph title, a specific description and no robots meta exclusion. The first 320 px check showed the years could reverse or wrap in Hebrew. The revised ranges stay together in chronological order. Browser tests covered two lessons and both calendars at five widths and followed both year links by keyboard. Google may rewrite titles or snippets. Compare clicks and impressions for equivalent complete periods after recrawl, accounting for position and device.

## Reading the national dashboard

On [the private dashboard](https://kitaalef.com/admin/growth), the active-user chart now compares the last completed date in the selected range with the preceding date and the same weekday one week earlier. It uses the property time zone and the daily GA4 rows already returned. It excludes the current partial day and future dates. A missing date, a hidden value or an unknown day boundary cannot produce a numeric change. Choose a range including the earlier date to see its comparison. Even a completed date can be revised by Google.

This comparison measures changes in GA4 active users. The existing side-by-side comparison measures page views on dates available from both systems. Consented first-party views have a different scope and UTC boundaries. Neither chart identifies the cause of a change.

Isolated tests used synthetic Google rows. The last two completed dates had 30 and 10 active users, giving a drop of 20. The prior week was outside the selected range. Separate tests covered zero, hidden and missing values, year boundaries and unavailable providers. Guests were redirected from both dashboard and CSV. A classroom admin received 404 and 403 respectively. A national admin received 200 for both. No extra provider request is needed.

## Two lessons for grades 4–6

The [library](https://kitaalef.com/learn) now links to both activities in Hebrew, English, Russian and Arabic. Each label identifies the Hebrew learning material in the translated interfaces. Before this change, the first unfiltered page had a link to the fixed-perimeter lesson and none to the frame lesson. Both lessons retain their canonical URLs. They follow [British Columbia Mathematics 5](https://curriculum.gov.bc.ca/curriculum/mathematics/5/core) on measuring rectangles and exploring the relationship between perimeter and area.

- [Fixed perimeter](https://kitaalef.com/learn/rectangle-fixed-perimeter) lets a learner vary the side lengths of a rectangle made from 24 or 28 cm of string. With 24 cm, changing the sides from 2 and 10 cm to 6 and 6 cm raises the area from 20 to 36 square centimetres.
- [Picture frame](https://kitaalef.com/learn/picture-frame-area-subtract) shows why each dimension loses twice the border width. A 12 by 10 cm sheet with a 2 cm border has an 8 by 6 cm opening. The 72 coloured squares represent the remaining cardboard.

Each lesson gained 12 Hebrew problems with worked solutions. Tests enumerated feasible dimensions and counted unit squares. A local browser test initially expected 104 square centimetres for the 4 cm border. The opening measures 4 by 2 cm, so the correct area is 112. The browser check was corrected and repeated. The lesson already gave 112.

## Evidence and gaps

- The count rose from 2,925 to 2,989. The increase comprises 24 new lesson exercises and 40 earlier tasks matched to [Grade 5 print evidence](../content/completion/grade-five-area-live.json) by slug, release and exact prompt, answer and reasoning. This release adds no worksheet, lesson URL, tool or explanation count. 47,011 exercises remain.
- Both signed eight-page originals passed content, source, watermark and QR checks. Both quiz submissions succeeded. Guests and another test account could not retrieve the originals. The checks used two existing QA accounts.
- Three local editorial tests exceeded five seconds during concurrent browser work. They passed when the complete suite ran alone with unchanged timeouts. The 320 px screenshot also exposed a wrapped comparison date, which was corrected and checked across all five widths. Type checks, 1,299 local tests and both hosted build and browser jobs passed. Public controls, keyboard navigation, reset and visible grid counts were checked from 320 to 1440 pixels. Automated checks of the new panels found no violations. The installed browser app navigated between lessons at 420 px. A separate service worker test checked offline recovery.
- All 15 child maps and the index passed validation. Both lesson dates were updated. Search engine indexing and traffic gains remain unconfirmed. During rollout 7 progress checks returned a status other than 200. The production guest checks confirmed the dashboard and export restrictions. No private screenshots were published.
- Production reported 2,238 guides, 2,030 lessons, 1,025 explanations, 301 tools and games, 300 calendar and institution pages, and 10,512 public pages excluding news. Counts alone do not establish individual quality. The worksheet inventory has 5,624 URLs with 1,244 of 2,548 eligible difficulty cells reaching ten. Individual worksheet acceptance remains with the worksheet automation.
- The public news feed showed 4 items. The newest was dated 2026-12-13T00:28:32+00:00. Signed-in production GA4, Search Console and Bing results, alert delivery, sustained news ingestion and physical mobile devices still require verification. Spending controls were unchanged.

## Google reporting account lookup awaiting deployment

[Development PR](https://github.com/oraskdev/eshkol/pull/475) · [Release PR](https://github.com/oraskdev/eshkol/pull/476) · Merge commit `1da785405547f58ef81a253f91b6f251b0098feb`

The follow-up adds a service account address to the private national dashboard and distinguishes a separate Search Console account. A property administrator can grant Viewer without handling private keys. The panel opens when Google reports disabled API access or missing permission. A configured address alone does not establish access.

Isolated browser checks verified the disabled-service link with a synthetic project number, keyboard access and five screen widths. Only the national admin could see the test address. It was absent from CSV exports. Type checks, 1,300 local tests and both hosted jobs passed. Render rejected the build before compilation because the workspace had exhausted its included pipeline minutes. The earlier release remained live. No billing changes or retry deployments were made. Verify the next normal deployment after capacity returns, then confirm that the signed-in national view shows the expected reporting accounts and a successful GA4 response. Keep provider account identifiers and audience data private.
