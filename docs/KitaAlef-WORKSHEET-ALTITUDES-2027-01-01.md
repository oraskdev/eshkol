# Worksheet coverage and exterior triangle heights · January 1, 2027 UTC

**All 2,520 eligible difficulty cells and all 630 all-level unions have at least ten distinct worksheets.** The minimum is ten in both the public inventory and an independent check using Hebrew tasks with age-matched lessons. The two releases preserved all 7,143 worksheet URLs.

[Live coverage](https://kitaalef.com/api/learning/worksheet-coverage) · [Worksheet sitemap](https://kitaalef.com/sitemaps/worksheets.xml) · [Every count and curriculum review pair](../content/completion/worksheet-eligible-status.json) · [Evidence and inspection list](../content/completion/worksheet-altitudes-jan01-live.json) · [Previous full filter crawl](../content/completion/worksheet-algorithms-four-jan01-live.json)

## What changed

The [enrichment worksheet](https://kitaalef.com/worksheets/triangle-altitudes) previously led pupils in grades 4–6 to a grades 7–9 lesson. It now links both ways with the [matching geometry lesson](https://kitaalef.com/learn/triangle-area-half-rectangle). The [older lesson](https://kitaalef.com/learn/triangle-area) retains its own worksheet. A rectangle can help compare areas even when it cannot contain the triangle. The new Hebrew example explains how to extend the base line and subtract the smaller triangle. [OpenStax Prealgebra 2e, section 9.4](https://openstax.org/books/prealgebra-2e/pages/9-4-use-properties-of-rectangles-triangles-and-trapezoids) supports the perpendicular height and area rule.

Three prompts cover four calculations. Independent coordinate and distance checks verified the original answer key. The separate example on the grade pages uses different dimensions. The private PDF and its signed address stay outside the public report.

The six Hebrew collections previously promised four levels on every sheet. Their summaries now separate the two formats. All six pages link to the lesson, the enrichment worksheet and the wider filtered catalog. Each page lists 60 cards matching its structured data. The last column includes other languages and uses the complete live filter.

| Grade and subject | Single level | Four levels | Hebrew total | Full filter |
|---|---:|---:|---:|---:|
| [4 geometry](https://kitaalef.com/worksheets/grades/4/geometry) | 9 | 157 | 166 | 194 |
| [4 math](https://kitaalef.com/worksheets/grades/4/math) | 55 | 274 | 329 | 420 |
| [5 geometry](https://kitaalef.com/worksheets/grades/5/geometry) | 9 | 157 | 166 | 194 |
| [5 math](https://kitaalef.com/worksheets/grades/5/math) | 52 | 262 | 314 | 408 |
| [6 geometry](https://kitaalef.com/worksheets/grades/6/geometry) | 9 | 166 | 175 | 204 |
| [6 math](https://kitaalef.com/worksheets/grades/6/math) | 52 | 261 | 313 | 394 |

## Coverage and review

We used only the 17 bands and eligible subjects under age-matched-source-v1. The four named levels were בסיס, ביניים, יישום and העמקה. Each canonical URL counted once per applicable level and once in the union. In the public inventory, 1,027 cells and 112 unions have exactly ten. Missing placements total zero. Wildcards and the 2,141 unsupported pairs contribute no targets. No pair was promoted.

We recomputed every level and union from the live response and matched the URL sets and stage links to the previous full HTML crawl. On each new release we revisited the 30 affected filters, including every paginated result. All 8,512 links across 193 pages per release matched. The filters were noindex and pointed to the unfiltered catalog. Unaffected filters used the previous HTML evidence.

The second check compared 26,053 static answer rows with the questions and required a nonempty answer and explanation. It used one URL per distinct normalized prompt sequence per level, excluded general preschool assignments, and verified subject membership and exact age overlap. All 2,520 sets of ten in the [representative list](../content/completion/worksheet-road-six-jan01-live.json) still passed. We checked 38 specialist links against six lessons where the subject label alone would miss relevant material. The 502 additional database worksheets were unnecessary to establish the minimum.

Two worksheets remain on age hold. Twelve older lesson links still need age review, down from thirteen. Five have no overlap. The evidence lists them under liveAudit.ageHolds and strict.reviewLinks. Unsupported ages were excluded from the independent check. These counts do not certify every individual answer in the library.

## Release and delivery

No PR was open at reconciliation. Both branches started at b4e43bde, with documentation ahead of the previous live release a35a9240. Both regular merges reached the production and handoff branches. All times are UTC.

| Merge | Render deployment | Live | Tests | Browser and installed PWA |
|---|---|---|---:|---|
| [#846](https://github.com/oraskdev/eshkol/pull/846) · 840d520d | dep-dcs15rdbedkc73dnmkhg | 2027-01-01T21:10:06.833378Z | 2,628 | [Passed](https://github.com/oraskdev/eshkol/actions/runs/53194098874) |
| [#847](https://github.com/oraskdev/eshkol/pull/847) · 9e4fb914 | dep-dcs1of0jo6nc73bsrfag | 2027-01-01T21:49:50.218202Z | 2,629 | [Passed](https://github.com/oraskdev/eshkol/actions/runs/53200545024) |

Type checks and production builds passed. After the fixed-length test caught four answer rows, the two connected calculations were grouped into a multipart question. A memory interruption required a build retry. The empty isolated database required the standard guide fixtures for the five-counter check. We checked production counts separately.

We verified 6,641 unique watermarked first pages and QR targets on 13,282 PDF pages in both builds. Only the revised preview changed from the previous release. The public WebP matched the tested file. Isolated signed downloads returned 200 to the owner, 403 to a different account and 401 to a guest. The signed file matched the built original and carried no-store and noindex. Both public guest requests returned 401. Authenticated production download and physical printing remain unverified.

Live checks covered 320, 390, 430, 768 and 1440 pixels, keyboard disclosure, preview retry and zoom, focus return, the sign-in gate and standalone PWA behavior. Automated accessibility checks on the tested main regions found no violations. Manual assistive technology testing remains open.

## Discovery and search

The homepage agreed with the catalogs on 2,138 lessons, 7,143 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. The 14 regular maps covered 13,351 distinct URLs. The recent news map repeated 80. The worksheet map held 7,319 URLs including collections. All individual worksheets had modification dates. Unknown dates stayed unset on 391 URLs, including 71 worksheet collection or catalog URLs. The revised worksheet and lesson share their edit timestamp. The six revised collections have a separate timestamp. All nine checked pages returned canonical, indexable HTML. The scan found no signed, filtered, private, PDF or preview paths in the maps.

Search Console logged nine sitemap submissions at 14:08:46 and 1,200 inspections on January 1. The 02:54:22 snapshot reported 7,320 indexed among 13,334 tracked before these changes. IndexNow returned HTTP 200 for the worksheet and lesson at 21:45:50 and the six collections at 2027-01-01T22:25:05.496Z. The release crawler verified all 13,351 regular canonicals. Individual Google and Bing indexing and traffic remain unconfirmed. GA4 reported the property API disabled.

The existing inspection workflow retains all 3,010 previous URLs plus six collections, for 3,016 unique public paths. Prioritize changed pages and high-impression pages with few clicks within the existing quotas. No provider or spending settings changed.
