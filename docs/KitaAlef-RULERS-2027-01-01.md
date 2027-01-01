# Worksheet coverage and ruler corrections · January 1, 2027

[PR #839](https://github.com/oraskdev/eshkol/pull/839) went live on [71ce5d9f](https://github.com/oraskdev/eshkol/commit/71ce5d9fa6325254ffa5619007f5355f94f760c9) at 06:49:04 UTC. Checked through 2027-01-01T07:30:41 UTC. Both the production and handoff branches received the regular merge. The starting production release was d68d14da. The evidence merge for #838 was present on both branches. Its eight lesson dates and the 13 previous worksheet dates remained intact.

## What changed for students

A pupil who estimates 6 cm and measures 4 cm 6 mm is off by **14 mm**. Comparing the estimate with the length rounded to 5 cm gives **1 cm**. The original wording left the two answers open to confusion. The revised tasks separate the measurements and name the units in the questions and solutions.

| Existing printable | Practice |
| --- | --- |
| [Read ruler marks](https://kitaalef.com/worksheets/ruler-nearest-cm-practice-n6) | Compare distances to adjacent centimetres, then measure from a nonzero mark. |
| [Estimate and measure](https://kitaalef.com/worksheets/estimate-then-measure-cm-n6) | Distinguish the exact error from the gap after rounding. |
| [Find a measurement error](https://kitaalef.com/worksheets/ruler-nearest-cm-detective-t19) | Check a shifted origin and compare rounding before and after adding lengths. |

All three Hebrew printables retain their URLs and four difficulty stages. I independently recalculated the 12 answer keys in millimetres, including the half-centimetre rule and rounding the total. The [Department for Education mathematics programme](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study) supports the distinction between guided centimetre work in Year 2 and millimetre arithmetic in Year 3. It is an age reference from England. No new Israeli curriculum mappings were inferred. The [lesson](https://kitaalef.com/learn/ruler-closest-centimetre-mark) and worksheets link in both directions.

## Coverage

The [public API](https://kitaalef.com/api/learning/worksheet-coverage) supplied the eligible subjects for 17 exact bands under `age-matched-source-v1`. Each named level has its own URL set. The union across the four levels must equal the direct all-level set, even where a single worksheet serves multiple levels. The catalog returned 24 measurement and time worksheets for Grade 2 and 20 for Grade 3 at each level and in each corresponding union.

| Check | Tested | Exactly ten | Below ten |
| --- | ---: | ---: | ---: |
| Eligible difficulty groups | 2,520 | 1,031 | 0 |
| All-level URL unions | 630 | 113 | 0 |
| Distinct Hebrew tasks with age-matched lessons | 2,520 | 1,282 | 0 |
| Unions of those representatives | 630 | 243 | 0 |

Both before and after deployment, I compared all 630 live filtered URL sets across 935 HTML pages with independent counts from the API. The result matched in both runs. I also checked each level separately for both revised grades. The strict check used one representative for each normalized prompt sequence per level. It required a static printable with Hebrew instruction metadata, answers and reasoning and a matching lesson age. It excluded generic preschool ages. I checked 1,845 static lessons and matched the dates of 290 additional public lesson records to the live sitemap. Grade 3 measurement and time has exactly ten representatives at every level.

**Review separately.** The [curriculum list](../content/completion/worksheet-eligible-status.json) retains 2,141 unsupported subject and age combinations. Two age holds remain outside the counts. Thirteen older lesson links cover only some or none of their stated ages. Six have no overlap, including map scale and triangle area in Grades 4–6. The affected age matches were excluded from the stricter check. The conflicting Grade 6 road safety [PR #724](https://github.com/oraskdev/eshkol/pull/724) remained separate and its held paths were absent from the sitemaps. No new worksheet URLs were necessary.

## Print and access checks

- The production build, all 2,468 tests in 250 files and the [browser workflow](https://github.com/oraskdev/eshkol/actions/runs/53099581876) passed. Local discovery passed after seeding the isolated magazine catalog.
- I rendered the entire static set from the original and merged releases. All 6,634 merged PDFs had two branded pages. Each of 13,268 footer QR codes and 6,634 distinct WebP preview QR codes decoded to the correct public worksheet. Only the three intended first-page images changed. The strict minimum holds without using the other 502 public worksheet URLs. These structural checks covered 26,025 task records. Independent arithmetic review covered the 12 changed tasks.
- The three live watermarked first pages matched the built images byte for byte. Live anonymous action and file checks returned six HTTP 401 responses. On the isolated production build, I retrieved the three signed originals through authorized test accounts, checked all six QR footers and verified guest 401 and cross-account 403 responses. Authenticated production downloads remain untested.
- All three pages fit at 320, 390, 430, 768 and 1,440 pixels. Main-content axe scans at both endpoints found no violations. The 54 computed contrast checks had a minimum ratio of 5.46 to 1. On the first sheet I also tested keyboard access from the catalog, zoom, Escape, focus restoration, a simulated 503 retry, sign-in gating and an installed standalone Chrome window.

## Discovery and search

All three direct HTML pages returned 200 with matching canonical, title, structured data and indexing directives. I verified title search, filtered discovery, lesson links and the five homepage totals against the public catalogs. They showed 2,135 lessons, 7,136 worksheets, 2,260 magazine guides, 400 coloring pages and 60 games. Filter and preview responses stayed out of search.

The [sitemap index](https://kitaalef.com/sitemap.xml) listed 14 regular files with 13,341 unique URLs and a 48-hour news file containing 80 of those URLs. The [worksheet file](https://kitaalef.com/sitemaps/worksheets.xml) contained 7,136 standalone pages plus 176 collections. All standalone entries had dates. Only the three revised worksheets changed to 2027-01-01T06:16:29.297Z. Across regular files 398 optional dates were absent, including 77 worksheet collection dates. The 72 held news paths remained absent.

The release worker checked 13,341 canonicals. IndexNow returned HTTP 200 at 07:29:15 UTC for all three named revisions. The existing worker now checks explicit worksheet edits against the published sitemap date and records a successful revision once. No additional worker or quota change was needed.

The last Search Console submission receipt covers nine sitemaps at 13:15:36 UTC on December 31, within the 24-hour interval. The January 1 inspection job reached 1,200 of 1,200. Its last rolling aggregate at 02:54:22 UTC was 7,320 of 13,334 indexed before this release. The three revised URLs join 2,950 earlier paths for inspection in the normal quota rotation. Google and Bing indexing of the revisions remains unconfirmed. GA4 reported its API disabled, so no traffic comparison is available.

[Evidence, public URL checks and pending inspections](../content/completion/worksheet-rulers-jan01-live.json) · [Counts and review list](../content/completion/worksheet-eligible-status.json)
