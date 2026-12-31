# December 31, 2026 · When two cities average to zero

Teachers in grades 7–9 can now use the [Hebrew](https://kitaalef.com/news/utah-stream-cities#stream-means), [English](https://kitaalef.com/en/news/utah-stream-cities#stream-means), [Arabic](https://kitaalef.com/ar/news/utah-stream-cities#stream-means) and [Russian](https://kitaalef.com/ru/news/utah-stream-cities#stream-means) editions to teach how a combined mean can hide opposite local trends. The four news catalogs link directly to the activity. It uses existing pages and adds no stories or standalone worksheets.

The [University of Utah report](https://attheu.utah.edu/research/urban-streams-carry-chemical-fingerprints-of-how-cities-grew/) describes different associations between housing age and dissolved organic carbon in Atlanta and Boston. The exercise labels its own readings as fictional. Subtracting the reading near newer homes from that near older homes gives 4 − 8 = −4 and 6 − 2 = 4 mg/L. The two equally weighted means both equal 5 mg/L. The pooled difference of zero hides the two changes. The readings alone cannot establish what caused them.

## Release and editorial checks

[PR #815](https://github.com/oraskdev/eshkol/pull/815) merged normally to the production and handoff branches. The six files between the previous live commit fc6b18ce and base cc4f3bd8 were worksheet records. No open daily-news55 change was found. The conflicting road safety PR #724 stays with the worksheet track. Render deployment dep-dcqu5n6k1f9s739g5ka0 went live at 05:20 UTC on 60cf3eaf82fcbee2bd990ddb1fcf3e5da4eaeb69. The public progress endpoint confirmed the same commit at 05:58 UTC.

| Jerusalem date · December 31 | Hebrew | English | Arabic | Russian |
| --- | ---: | ---: | ---: | ---: |
| Distinct stories today | 10 | 10 | 10 | 10 |
| Missing translations | 0 | 0 | 0 | 0 |
| Full archive cards | 123 | 123 | 123 | 123 |

All ten stories were already live at the first check. Rechecked ten primary articles, including nine matches against university feeds. Nine recent Israeli trend terms had no match with these source titles. All 40 editions passed checks for full text, visible and structured KitaAlef Team bylines, titles, descriptions, citations, reciprocal hreflang, publication times, RSS and both news maps. The 40 shared WebP assets matched the previously reviewed watermarked images. The four revised editions retain their original publication times. Only the four article editions and four catalogs received the new 04:45:42 UTC revision. Search by translated activity title returned the story and filtered results stayed out of search.

## Product and access checks

The national dashboard now groups reviewed activities in the rolling news window by five skills. It counts a story once across translations and shows how many leave at the next expiry and how many will remain. The forecast covers current stories only. Activities remain available in the archive.

- Typecheck, production build, 2,305 tests across 229 files and [GitHub browser and installed PWA checks](https://github.com/oraskdev/eshkol/actions/runs/52903748601) passed.
- Tested eight live pages at 320, 390, 430, 768 and 1440 px. All seven controls retained visible focus at 320 px. Scoped axe checks at 320 and 1440 found no violations. After an initial local timeout, explicit focus after page load passed locally and live. Checked empty and full scores, reset and solutions. Reviewed four A4 browser PDFs with questions and open answer keys together on page two.
- Tested guest, teacher, classroom admin and national super-admin against isolated data. Checked five reporting periods, twelve related routes and the main dashboard and export. Only the national super-admin saw the skill summary. All 14 anonymous production requests redirected to login with no-store and noindex. Signed-in production UI and physical devices remain unverified.

## Inventory and search

All five homepage counts matched the public catalogs. There were 2,132 lessons, 7,121 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. The stricter acceptance totals included 2,246 guides, 2,132 lessons, 53,539 worked exercises, 1,034 explanations, 330 tools and games, 300 calendar and institution pages and 12,148 public pages excluding news. No extra credit was added for translations, buttons or dashboard counts.

The index exposed 15 child sitemaps, including the 48-hour news map. Their union contained 13,278 distinct URLs. All 80 recent editions were within 48 hours and present among the 492 regular news URLs. All 68 prior held paths returned 404 and were absent. Keep the Al-Qasemi access hold, Stockholm correction review and previous publisher exclusions.

The release crawler verified 13,278 canonicals at 05:55 UTC. IndexNow acknowledged the eight revisions with HTTP 200. The latest observed Google Search Console submission covered nine sitemaps on December 30 at 12:30 UTC. The December 31 03:19 UTC inspection job reported one check and an aggregate of 7,262 of 13,278 indexed before this deployment. Neither provider supplied an individual indexing verdict for these changes. Carry all eight in the 2,604 active paths and retain 253 more unresolved URLs separately. Follow existing quotas and prioritize new URLs and high-impression pages with few clicks.

## January 1 leads and remaining work

- [Maui College](https://www.hawaii.edu/news/2026/12/28/kaana-manao-giving-thanks-part-2/) · Compare an eight-week summer course with a registered apprenticeship. Resolve conflicting newspaper dates and verify current eligibility before offering application advice.
- [Utah time diary](https://attheu.utah.edu/facultystaff/winning-mindset/) · Compare a stated goal with time actually spent. Check the earlier profile date and distinguish personal advice from research.

Both publisher titles and RSS dates matched. Recheck freshness, overlap, rights and corrections before publication. Neither lead was scheduled or published.

The [master tracker](../content/completion/master-operations.json) retains open work on production provider comparisons, attribution, delivery receipts, spending reconciliation and device checks. The [worksheet review](KitaAlef-PLANETARY-YEARS-2026-12-31.md) separately tracks 36 Hebrew instruction gaps across nine age and subject pairs. This release changed no workers, limits, subscriptions or worksheet content.

[Release evidence and inspection lists](../content/completion/stream-means-dec31-live.json)
