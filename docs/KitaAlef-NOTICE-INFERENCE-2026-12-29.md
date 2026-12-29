# English reading practice and catalog submission history

Verified 2026-12-29T10:44:53+00:00 on [KitaAlef](https://kitaalef.com/learn/english-notice-inference). [Dated checks and inspection lists](../content/completion/notice-inference-dec29-live.json).

## What changed

Students read three fictional English notices and decide whether each of nine claims is supported, contradicted or left open. Each choice reveals a relevant quotation and a Hebrew explanation. For example, permission to bring a camera tells us nothing about whether a guide will lend one. The separate printable asks when to bring a blue pass. Only a recipient who has not already uploaded a copy needs to bring it on Friday. The [British Council B1 reading collection](https://learnenglishteens.britishcouncil.org/skills/reading/b1-reading) informs the reading level. The grades 10–12 assignment is an editorial choice.

National admins can distinguish an acknowledgement predating a News catalog edit from a missing receipt. The newest valid timestamp wins regardless of record order. Invalid dates are rejected. A pending response stays separate from acceptance.

## Releases and tests

- At 08:48 UTC both branches contained evidence through 42cd8462 after live 920f25f2. News #783 was already present. No daily-news55 PR was pending. Grade 6 PR #724 remained separate.
- [#784](https://github.com/oraskdev/eshkol/pull/784) shipped d7549c33 at 09:29 UTC. [#785](https://github.com/oraskdev/eshkol/pull/785) shipped dcc8787c4cd862b2e53f0748ea3327ec2ce57a79 in Render dep-dcpo67tckfvc73bohls0 at 2026-12-29T10:08:30.511786Z. Both regular merges went to the production branch and kitaalef-v2-handoff.
- [First browser run](https://github.com/oraskdev/eshkol/actions/runs/52486318638) and [follow-up](https://github.com/oraskdev/eshkol/actions/runs/52492407179) passed full builds, printable preparation and desktop, mobile and installed-app checks. The isolated suite passed 2,207 tests across 204 files on #784, then 72 focused tests passed after #785. Both local Next builds passed. Limited local disk space meant stopping the second local bulk printable step and using CI for that batch.
- Tab navigation exposed 18 covered controls across 135 stops in the first live build. After the fix all 135 were clear at 320, 390, 430, 768 and 1440 px locally and live. All 27 answer responses matched the independent key and quoted their source notices. No main-region axe A/AA findings at 320 or 1440 px. Chromium required the local certificate exception for live rendering. Separate HTTPS requests verified public HTML and metadata.
- The signed two-page local original returned 200 to its owner, 403 across accounts and 401 anonymously. Both footer codes and the watermarked first-page preview decoded to the lesson. Live action and original returned 401 anonymously, and the live preview code decoded correctly. Privileged live PDF signing, physical printing and physical devices remain unverified.
- All 14 live anonymous admin checks denied access. Isolated guest, classroom admin and teacher roles could not access national data or exports. Synthetic super-admin checks covered all five periods, a stale weekly export refusal and one each of current, pending, outdated and missing catalog receipts. Authorized production dashboard and export checks remain open.

## Accepted content and discovery

The release API returned 2,120 lessons, 2,246 guides, 1,034 explanations, 53,539 worked exercises, 330 tools and games, 300 calendar and institution pages and 12,096 accepted public pages excluding News. One new lesson counted. Choices and drafts earned no separate credit.

The worksheet API still reports 2,496 of 2,496 eligible cells satisfied across 7,081 worksheets. The 2,147 review-only pairs remain separate. Worksheet owners should review the ten existing workshop links individually and correct the earlier drawer title and location answer. No worksheet entries changed.

The five homepage links matched 2,120 lessons, 7,081 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. Magazine inventory includes pages outside the accepted guide count. All 15 child sitemaps and 52 requested URLs passed. The homepage uses a bare origin canonical and the sitemap adds a trailing slash. The literal test failed for that pair. Both normalize to the same root, checked separately with index and follow directives.

The lesson has a self-canonical, Hebrew description, B1 citation and December 29 lastmod. It appears on page 3 of the English subject list and in exact grade 10, 11 and 12 filters, outside grade 9. Learning, teacher, student and parent searches return it. Filtered pages are noindex. The reported-speech link works both ways.

## News for December 29 in Jerusalem

Preflight and final feeds matched. Ten distinct reports, ten editions each in Hebrew, English, Arabic and Russian, 40 total, zero missing. The daily ceiling was reached before this run. No additional stories or translations were published. All four catalogs showed 104 distinct links each. All 40 headlines were discoverable. Public dates, visible and structured KitaAlef Team bylines, canonical and reciprocal language links, RSS and both News sitemaps passed. The regular map held 416 entries and the 48-hour map held 80. All 40 image variants matched the approved originals. All 44 article and catalog layouts passed five widths and 40 article A4 renders completed. Sixty held paths were absent from both maps.

For December 30, revisit [Elon student research](https://www.elon.edu/u/news/2026/12/28/new-elon-journal-issue-explores-political-communication-and-artificial-intelligence/) and [Hawaiʻi workforce grants](https://www.hawaii.edu/news/2026/12/27/usda-agriculture-federal-grants/). The article and feed checks now agree. Recheck source timestamps, corrections and freshness in the existing job. [Utah’s fossil evidence](https://attheu.utah.edu/research/carbon-clues-how-we-can-improve-our-knowledge-of-extinct-mammal-diets/) remains on hold after feed HTTP 403. The UCF football result lacks a clear education angle. Keep two Qasemi leads and one Beit Berl lead on hold pending production validation. All seven article pages responded with 200. Ten usable Israel trends produced no matches. Nothing was published ahead of date.

## Search and operations

Search Console logged nine sitemap submissions on December 28 at 11:25 UTC. The December 29 03:28 UTC coverage job recorded seven inspections and an aggregate 7,227 of 13,130 indexed before this lesson shipped. No per-URL Google or Bing verdict is available for the new lesson. Carry forward 2,415 active paths, including the lesson, and 276 additional unresolved URLs in the evidence file. All are still in the public inventory.

The release crawler verified 13,131 canonicals at 10:03 and 10:42 UTC. IndexNow reported one submitted URL at 10:03:53 and zero additional URLs at 10:42:37. Neither batch names the lesson or supplies its individual HTTP receipt. Search indexing remains unknown.

Growth report and alert checks completed at 10:10:44 UTC. Delivery is unverified. GA4 returned api-disabled. Preserve the existing runner cadence, authorization boundary and spending limits. No additional jobs or paid services were started.
