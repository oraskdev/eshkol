# Worksheet coverage and preschool listening · December 27, 2026

[Release receipts](../content/completion/preschool-listening-dec27-live.json) · [Eligible counts and curriculum review](../content/completion/worksheet-eligible-status.json) · [Print checks and stricter recount](../content/completion/worksheet-print-audit-dec27.json)

All **2,484 eligible difficulty cells** and **621 all-level unions** reached ten distinct public worksheet URLs. The minimum in both checks was ten even after excluding all general preschool entries and using only resources that passed local PDF checks. Item-level educational review across the historical catalog remains open.

## Changes for families and teachers

The previous API total already passed. Removing general preschool labels left twelve cells below ten. The following three groups now each have ten cohort-specific sheets for בסיס, ביניים, יישום and העמקה. Each sheet has four different tasks, one per level. It counts once in the all-level view.

| Age and subject | New | Retained | Example and teaching goal |
| --- | ---: | ---: | --- |
| 5–6 · שפה וסיפור | 9 | 1 | [Following drops to the shelf](https://kitaalef.com/worksheets/story56-tracks) asks children to explain a story using clues and distinguish an inference from a guess. |
| 3–4 · מודעות לצליל | 10 | 0 | [Syllable train](https://kitaalef.com/worksheets/sound34-station) uses hand movements to count spoken syllables and compare fruit names. |
| 2–3 · מודעות לצליל | 10 | 0 | [The bee takes a turn](https://kitaalef.com/worksheets/listen23-bee) uses buzzing, pauses and gestures to practice listening and waiting. |

The six linked lessons support adult-led oral play. The teaching references are England's Department for Education [Development Matters](https://www.gov.uk/government/publications/development-matters--2/development-matters) for birth to three and three to four, and [year 1 English](https://www.gov.uk/government/publications/national-curriculum-in-england-english-programmes-of-study/national-curriculum-in-england-english-programmes-of-study) for retelling and inference at five to six. These are pedagogical references for original Hebrew activities. The retained [Hanukkah story](https://kitaalef.com/worksheets/hanukkah-story-kg) kept its URL. Shorter print credits on nine older worksheets restore footer margins and retain the source links.

## Release and verification

- Both branches began at `f360c9eb`. The live application was `322e0ee4`. [PR 752](https://github.com/oraskdev/eshkol/pull/752) merged after [production build and Chromium journeys](https://github.com/oraskdev/eshkol/actions/runs/52088203132/job/161060530489) passed. Type checking and 2,109 tests in 194 files passed locally. An image test timed out during concurrent PDF rendering and passed on a sequential full rerun at the original timeout. [PR 724](https://github.com/oraskdev/eshkol/pull/724) remains separate.
- Render deployment `dep-dcoe0hm1egvs73bfjimg` went live at 10:15:47 UTC. The [progress API](https://kitaalef.com/api/editorial/progress) served `021d4eb0ce959aa37ff254f7df5938f454d2b825` at 10:16:20 UTC. No worker, rollback, gate, schedule or spending changes were made.
- Two reads of the [live coverage data](https://kitaalef.com/api/learning/worksheet-coverage) agreed under `age-matched-source-v1`. The eligible subject sets stayed unchanged. Independent grade expansion reconciled 26,050 pair memberships and 7,069 unique eligible URLs with the [worksheet sitemap](https://kitaalef.com/sitemaps/worksheets.xml). Twelve other worksheet URLs were excluded. Keep the 2,150 unsupported combinations in `curriculumReviewByBand` pending age-matched sources. Wildcards do not count.
- The stricter recount used 6,528 distinct eligible URLs from 6,579 static printables. It excluded 41 general preschool URLs and did not need any of the 502 other catalog items outside the static rendering run. For each eligible pair the set union of the four levels matched the distinct all-level URL set. No cell fell below ten.
- Local rendering covered 13,158 A4 pages and 25,804 tasks. Checks included alignment and distinct prompts, answer and explanation text, QR destinations, margins, logos and watermarks. Seven symbol or numeral cases received separate PDF text checks. The audit records per-file hashes. These mechanical checks cannot establish correctness or age fit of every historical solution.
- The three filtered catalogs and all twelve named difficulty views matched the live API by URL. Exact-age entries numbered ten in each. Unfiltered-by-level results also showed general preschool material, giving 23, 22 and 22 cards respectively. Stage anchors, first-page controls, lesson search and links in both directions passed. All 116 new tasks were checked against independently selected expected responses or actions, along with four retained story tasks.
- Live checks covered 39 signed originals and their first-page WebP previews. All 78 PDF QR codes and 39 preview codes resolved to the expected public URLs. Page-one raster comparison, watermarks, sources, solution pages and margins passed. Anonymous actions and files returned 401. A different account received 403 and authorized requests received 200 with no-store. Four private routes redirected with noindex.
- Chromium tested three journeys at 320, 390, 430, 768 and 1,440 pixels, including keyboard zoom, focus return, gated saving and preview retry. The installed 420-pixel PWA opened the sound filter and worksheet. The 390-pixel audit of 48 pages found no overflow or axe violations. Icons, gradients and watermark backgrounds triggered manual checks. Sampled header labels and worksheet text were visually reviewed. Physical printing, full assistive technology use and signed checks of the entire catalog remain open.

## Discovery and follow-up

The homepage and catalogs agreed on 2,104 lessons, 7,081 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. The editorial acceptance count for guides is 2,246. All 15 child maps currently listed by the [sitemap index](https://kitaalef.com/sitemap.xml) passed. Of 7,233 worksheet-map entries, 7,081 were standalone worksheets. Collection and landing URLs do not count as worksheets.

The 45 checked detail pages and homepage returned 200 with self-canonicals, titles, descriptions, headings and indexable directives. The 35 new canonicals carried December 27 dates. The ten older pages retained their December 5 or 6 dates. Another 1,044 previously checked worksheet dates remained December 23. Duplicate filter views remained noindex.

On December 27 at 10:49 UTC the release crawler verified 13,035 canonicals on this commit. IndexNow reported submitting 35 URLs and Search Console reported resubmitting nine sitemaps. The aggregate receipts do not list which paths or maps were submitted. The previous nine-sitemap receipt was December 26 at 10:45 UTC. The last available pre-release inspection summary at 04:00 UTC on December 27 reported 7,010 of 12,938 URLs indexed. Bing Webmaster reporting was unconfigured in the verification environment.

Carry the 2,244 public paths in the receipt through the existing capped URL Inspection workflow, prioritizing the new pages. Keep the 20 editorial holds and 12 unpublished paths separate. Neither aggregate provider logs nor inclusion in a sitemap confirms individual URL indexing or traffic.
