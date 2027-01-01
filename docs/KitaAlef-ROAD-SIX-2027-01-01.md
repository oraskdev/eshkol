# Grade 6 road safety · 1 January 2027

[Open the collection](https://kitaalef.com/worksheets/grades/6/road-safety) · [Release receipts](../content/completion/worksheet-road-six-jan01-live.json) · [Counts and curriculum review](../content/completion/worksheet-eligible-status.json)

**All 2,520 eligible difficulty groups and all 630 distinct URL unions meet the ten-worksheet minimum.** The production API and worksheet sitemap agree on 7,143 standalone pages. Grade 6 road safety was the only group to change. It grew from 10 to 17 at each of the four levels. There are 17 unique pages across levels. Each new page contains four different tasks.

## What changed

The ten earlier sheets concentrated on bicycle lights. This release adds map reading, route comparison, interpreting stopping distances, distinguishing missing information from measurements, and testing a safety campaign. All observations and figures are classroom examples. The activities do not require experiments in traffic.

- [דרך קצרה או דרך מתאימה? מסלולים לבית הספר · דף עבודה](https://kitaalef.com/worksheets/road6-routes)
- [מה חסר במפת הבטיחות של השכונה? · דף עבודה](https://kitaalef.com/worksheets/road6-map-key)
- [קו העצירה. איפה הסתיים כל שלב? · דף עבודה](https://kitaalef.com/worksheets/road6-stop-line)
- [בלשי מרחקים. משחזרים את נתוני הבלימה · דף עבודה](https://kitaalef.com/worksheets/road6-missing-distance)
- [מה אפשר ללמוד מניסוי תגובה והסחת דעת? · דף עבודה](https://kitaalef.com/worksheets/road6-attention)
- [עורכים כרזה לבטיחות בדרך לבית הספר · דף עבודה](https://kitaalef.com/worksheets/road6-poster)
- [מבחן הכרזות. כמה תלמידים הבינו את ההנחיה? · דף עבודה](https://kitaalef.com/worksheets/road6-message-test)

The linked lessons cover [choosing a walking route](https://kitaalef.com/learn/safer-school-route), [reaction and braking](https://kitaalef.com/learn/reaction-and-braking) and [campaign messages](https://kitaalef.com/learn/road-safety-campaign). The team checked the age 7–12 labels and teaching aims on the UK Department for Transport's THINK! pages. The Hebrew cases, data and exercises are original. The examples do not establish local law or predict a safe stopping distance.

[safer-school-route](https://www.think.gov.uk/resource/lesson-3-map-your-journey/) · [reaction-and-braking](https://www.think.gov.uk/resource/lesson-6-science-of-stopping/) · [road-safety-campaign](https://www.think.gov.uk/resource/lesson-5-campaign-spotlight/)

The independent check used the tables to recompute distances, compare alternatives and test claims in all 28 tasks and three lesson questions. For example, the two reaction-time means differ by 40 milliseconds. Five additional pupils would have to understand the second message to reach at least three quarters of a group of 30. The reconstructed braking distances are 17, 14 and 21 metres. The open answers distinguish missing observations from unsafe conclusions.

## Release and verification

Before editing, we checked release 34906d01 against both branches at d37a0dd4, including the three ruler updates in #839 and ten English lesson updates in #840. The original #724 changes conflicted with seven newer files. [PR #841](https://github.com/oraskdev/eshkol/pull/841) preserved the original commit, integrated the content with the current catalog and revised tasks and answer keys. GitHub records [#724](https://github.com/oraskdev/eshkol/pull/724) and #841 as merged. Both branches advanced by regular merge to [dd1501b4](https://github.com/oraskdev/eshkol/commit/dd1501b4eac012bbd3b940b5b4fabf8160c7845c). Render deployment `dep-dcrn7bs0916s73bqjt80` went live at 2027-01-01T09:50:50.434005Z. The public progress endpoint confirmed the release.

- The production build passed, as did 2,503 tests in 251 files and [GitHub's browser and installed PWA workflow](https://github.com/oraskdev/eshkol/actions/runs/53118278613).
- We expanded only the live age-matched-source-v1 eligibleSubjectsByBand list across 17 bands. The four named levels are בסיס, ביניים, יישום and העמקה. We deduplicated by standalone canonical path, compared each union with a direct age and subject selection and checked the actual filtered HTML. All 935 paginated views matched before and after publication. Of the live groups, 1,027 difficulty groups and 112 unions contain exactly ten URLs. The minimum is ten in both cases.
- We independently rendered the 6,641 repository worksheets, verified 13,282 PDF footer codes, branding and 6,641 distinct first pages with matching QR destinations. Existing previews were unchanged. The remaining 502 live catalog entries were outside this print audit. The minimum holds without them.
- The second count used distinct normalized Hebrew task sequences per level, required answers and explanations, and checked the linked lesson age. It excludes generic preschool matches and explicit non-Hebrew editions. All 2,520 groups and 630 unions passed. The evidence lists ten representative worksheet slugs per group. This checks task structure and distinctness across the library. Independent answer review in this release covered the new material.
- We recomputed subject tags including broader disciplines. Five combinations depend on specialist tags whose lesson names use a different discipline. We checked 38 representative worksheet links against six live lessons. Grade 3 graphs teach statistics, Grades 5 and 6 geometry covers perimeter and volume, Grade 9 outcome tables teach probability, and the age 5–6 sound activity supports reading readiness.
- Keep the 2,141 unsupported combinations in curriculumReviewByBand until age-matched evidence exists. Two worksheets remain on age hold. Thirteen earlier worksheet links have incomplete age overlap, including six with none. The stricter check excludes each unsupported placement. See liveAudit.ageHolds and strict.reviewLinks for the exact paths or slugs.

## Delivery and discovery

All seven live first-page previews matched the local watermarked WebP files byte for byte. We inspected the 14 new PDF pages. Isolated accounts on the production build before merge and the merged build after deployment returned 200 for authorized signed downloads, 403 for another account and 401 for guests. The files matched the originals and carried no-store and noindex. Both pages of each file linked back to its public canonical via QR. All 14 live guest requests to action and file routes returned 401. Authenticated downloads on the live service remain unverified because no production test account was available.

All seven pages fit right-to-left layouts at 320, 390, 430, 768 and 1440 pixels. Automated main-content checks at 320 and 1440 reported no violations. Review of 306 contrast findings gave a minimum ratio of 5.46 to 1. The route worksheet also passed the keyboard, focus return, preview and protected save checks at all five widths. Its installed PWA opened the first stage and preview in standalone mode.

The five homepage totals matched the public catalogs. There were 2,138 lessons, 7,143 worksheets, 2,260 magazine guides, 400 coloring pages and 60 games. Search found all seven sheets and three lessons. The lesson links work in both directions. Each Grade 6 road-safety filter returned 17 unique paths with the correct stage anchors. Filter views remain noindex with the worksheet catalog as canonical.

All 12 affected pages returned 200, self-canonical, indexable HTML with titles and descriptions. The seven worksheets, three lessons and two updated collections carry the content revision time 2027-01-01T09:16:57.135Z. All older standalone worksheet and lesson dates were preserved. The worksheet sitemap has 7,319 entries including collections. All standalone worksheet URLs have dates. Across the site, 398 existing URLs omit optional lastmod, including 77 worksheet catalog or collection entries. We left unknown dates unset.

The index led to 14 regular sitemaps with 13,351 unique URLs plus a 48-hour news sitemap with 80 entries already in the regular set. The prior 72 unpublished news paths remained excluded. The checks found no private classroom, signed file, preview or filter URLs in the public maps.

## Search follow-up

The release worker verified 13,351 canonicals at 10:31:15 UTC. The existing IndexNow job reported 12 submissions at 10:31:19 UTC. HTTP 200 and revision dates were logged for both Grade 6 collections. The ten new URLs match the remaining batch size. The receipt does not enumerate those ten individually.

The latest Search Console resubmission log records nine sitemaps on December 31 at 13:15 UTC. January 1 inspections used the existing 1,200 allowance. The last snapshot at 02:54 UTC reported 7,320 of 13,334 indexed before deployment. There is no current URL-specific Google or Bing verdict for this release. GA4 reported its property API disabled at 09:53 UTC, so comparable traffic evidence is unavailable.

Carry forward the 2,963 prior inspection paths plus ten new ones. Both collection paths were already listed. The 2,973 unique URLs in inspectionFollowUp are eligible for follow-up. Neither a sitemap entry nor an accepted submission confirms search indexing, clicks or rankings. Keep the existing quota and inspect the new pages and high-impression, low-click pages through the existing workflow.
