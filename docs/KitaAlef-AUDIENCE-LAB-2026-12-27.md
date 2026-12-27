# Counting readers and reviewing translations · December 27, 2026

[Release receipts](../content/completion/audience-lab-dec27-live.json) · [Master tracker](../content/completion/master-operations.json) · [Worksheet checks](KitaAlef-WORKSHEET-RECHECK-2026-12-27.md)

## Counting readers

The activity is available in [Hebrew](https://kitaalef.com/news/marquette-views-users-sessions#audience-lab), [Arabic](https://kitaalef.com/ar/news/marquette-views-users-sessions#audience-lab), [English](https://kitaalef.com/en/news/marquette-views-users-sessions#audience-lab) and [Russian](https://kitaalef.com/ru/news/marquette-views-users-sessions#audience-lab). [Marquette Today](https://today.marquette.edu/2026/12/marquette-today-surpasses-1-5-million-annual-views-for-first-time-in-2026/) reported annual growth of 27.2% for views, 39.9% for sessions and 57.2% for users. Students explore how the same number of views and visits can represent different numbers of readers.

| Fictional scenario | Views | Sessions | Distinct readers |
| --- | ---: | ---: | ---: |
| Noa opens two pages, Sami one, then Noa returns for three | 6 | 3 | 2 |
| Noa opens one more in the same session | 7 | 3 | 2 |
| Sami returns for one page instead | 7 | 4 | 2 |
| Yael visits for the first time instead | 7 | 4 | 3 |

Each choice starts from the first row. The example uses no student or visitor data. It adds zero standalone pages to library totals.

The national dashboard separates first translations from translations requiring review against the current source. Reports count each affected story once and retain per-language missing counts. A mismatch continues to suppress stale translations. The dashboard displays an unavailable state if the report cannot load. No new workers, paid provider calls or limit changes were introduced.

## Daily news

The Jerusalem day already had ten reports at intake. No translation was missing. No report was added. All ten original source checks passed. None matched the nine sampled Israeli trend phrases.

| Language | Published today | Missing | Catalog | RSS today / total |
| --- | ---: | ---: | ---: | ---: |
| Hebrew | 10 | 0 | 84 | 10 / 30 |
| Arabic | 10 | 0 | 84 | 10 / 30 |
| English | 10 | 0 | 84 | 10 / 30 |
| Russian | 10 | 0 | 84 | 10 / 30 |

The regular news sitemap contained 336 editions and the 48-hour map contained 40. Checks covered 40 daily and 12 archive editions, including visible and structured KitaAlef Team attribution, reciprocal language links, source links, dates, descriptions, indexability and three watermarked image sizes per story. The Marquette pages retain the original publication time. Structured modification times and sitemap entries match the activity revision at 11:49:41 UTC.

Three December 28 leads remain unpublished. Recheck dates, corrections, source access and duplication before use. The Al-Qasemi school mural remains on hold because the Render publisher received HTTP 403 for robots.txt. Berkeley commencement reaches seven days at 20:33:59 UTC on December 28. For the Georgia research lead, distinguish reported cases from confirmed outcomes and association from causation. The receipt records original URLs and freshness windows.

## Release evidence and remaining work

- [PR 753](https://github.com/oraskdev/eshkol/pull/753) merged after [production build and browser checks](https://github.com/oraskdev/eshkol/actions/runs/52104187492/job/161111924493). Both branches started at `3ef53346`, with only worksheet receipts since `021d4eb0`. No pending daily-news55 change. PR 724 remains separate.
- Render deployment `dep-dcofv06q1p3s73d1f3t0` served `b64dd5d4b561ac4c4a4900b58b077fd280fc58ad` at 12:28:56 UTC. Local type checks and 2,112 tests in 194 files passed.
- Live testing covered 320, 390, 430, 768 and 1,440 pixels, 80 audience selections, keyboard access and 16 automated accessibility scans. Four isolated activity prints each fit one A4 page. Eleven protected Hebrew article PDFs matched their previews and QR destinations. Guests received 401 and another account received 403. Twelve national pages and exports redirected guests to sign-in with noindex. Five-width synthetic dashboard checks passed. Signed-in production role, report delivery and alert-resolution checks remain open.
- Discovery passed on 57 public paths, the index and all 15 child maps. The release crawler confirmed 13,035 canonical URLs at 13:02:51 UTC. All five homepage counts matched 2,104 lessons, 7,081 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. The separate acceptance counts include 2,246 guides, 1,025 explanations, 53,539 exercises, 330 tools and games, 300 calendar and institution pages and 12,080 public pages excluding news. The worksheet API retained 2,484 satisfied cells. Of 137 education and academic feeds, 101 were healthy in the 48-hour window.
- IndexNow returned HTTP 200 for the four catalog and four Marquette revisions at 13:02:55 UTC. The existing daily Search Console job reported nine sitemap submissions at 10:49 UTC before this deploy. The last available inspection summary at 04:00 UTC reported 7,010 of 12,938 URLs indexed. Bing Webmaster reporting was unconfigured in the verification environment. No current per-URL Google verdict or corresponding traffic data was available. Keep the 2,244 active paths in the existing capped workflow with the eight revisions prioritized. Keep 20 withdrawn and 12 unpublished paths separate.
