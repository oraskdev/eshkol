# Finding classroom materials on KitaAlef

Verified 2026-12-11T22:27:18.509199+00:00 on release `468c96d95706c5a35158592b5c5842137b9cd86c`. [Production merge](https://github.com/oraskdev/eshkol/pull/368) · [Build and browser tests](https://github.com/oraskdev/eshkol/actions/runs/48885519888/job/150338166485)

## Search

Three Hebrew searches that returned zero cards in production now find results. Search recognizes the requested grade before expanding text synonyms, extracts the subject and worksheet type, and applies remaining terms alongside the selected filters. Five links on the Hebrew homepage go directly to subject collections in grades 1–4. All five returned HTTP 200 with self-referencing canonical links, allowed indexing and appeared in the worksheet sitemap.

| Query | Live matches |
| --- | ---: |
| דפי עבודה בחשבון לכיתה א | 167 |
| דפי עבודה באנגלית לכיתה ב | 18 |
| דפי עבודה לכיתה א | 406 |

## Directory size

Each result page renders up to 48 cards. Links work without client-side JavaScript. Unfiltered pages have their own canonical URLs. Filtered searches stay out of the index. Each measurement uses the HTML response body in bytes after decoding transport compression. The receipt also includes reproducible gzip sizes using level 6. These are payload measurements. Actual browsing time depends on network, device and server conditions.

| Directory | Before | After | Reduction |
| --- | ---: | ---: | ---: |
| [/worksheets](https://kitaalef.com/worksheets) | 12,304,257 | 221,645 | 98.2% |
| [/learn](https://kitaalef.com/learn) | 8,510,441 | 134,889 | 98.4% |
| [/parents](https://kitaalef.com/parents) | 416,791 | 82,596 | 80.2% |
| [/teachers](https://kitaalef.com/teachers) | 2,617,395 | 129,626 | 95.0% |
| [/kindergarten](https://kitaalef.com/kindergarten) | 233,057 | 103,544 | 55.6% |
| [/students](https://kitaalef.com/students) | 2,043,091 | 117,780 | 94.2% |
| [/bagrut](https://kitaalef.com/bagrut) | 189,634 | 107,998 | 43.0% |

## Search discovery

Google documents a 2 MB limit on uncompressed HTML for search crawling. Reading the first 2,097,152 bytes of the original HTML found 2,246 of 5,563 worksheet card links and 4,418 of 7,881 library card links. Other pages and sitemaps can still provide discovery paths for the remaining URLs. The largest response across the two updated page sequences was 259,725 bytes. [Googlebot file limits](https://developers.google.com/search/docs/crawling-indexing/googlebot) · [Google pagination guidance](https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading)

## Production verification

A traversal of the next-page links found 5,563 distinct worksheet links across 116 pages and 7,881 distinct library links across 165 pages. These lists overlap. The worksheet directory included all 5,563 worksheet detail URLs from the sitemap. The library included all 2,020 learning detail URLs from the sitemap. All fourteen content sitemaps, the index and the language sitemap passed validation. Search engine inclusion and changes in human visits require separate provider data.

All 1,170 tests passed. The production browser checks covered keyboard navigation, page boundaries, previews, retained filters and views at 320, 390, 430, 768 and 1440 px. The pager passed scoped automated accessibility checks. The mobile PWA recovered from offline mode. The national reporting and export routes required sign-in for guests. [Verification data](../content/completion/library-discovery-live.json)
