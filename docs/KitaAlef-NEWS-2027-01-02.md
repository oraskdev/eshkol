# January 2 education news in four languages

The Jerusalem publication day opened with zero reports and four matching archives of 133 stories. At 2027-01-02T00:59:24.535129+00:00 the [Hebrew](https://kitaalef.com/news), [English](https://kitaalef.com/en/news), [Arabic](https://kitaalef.com/ar/news) and [Russian](https://kitaalef.com/ru/news) catalogs each had 143 distinct titles and summaries, including all ten January 2 reports. No translations are missing. The daily shortfall is zero.

[Release and URL evidence](../content/completion/news-jan02-live.json) includes both deployments, source checks, page and image receipts, anonymous access results and 3,056 URLs awaiting inspection evidence.

## Published reports

| English edition with links to the other languages | Primary source | Announced (UTC) |
|---|---|---|
| [Rochester’s graduation debt figures use two different groups](https://kitaalef.com/en/news/rochester-loan-groups) | [University announcement](https://www.rochester.edu/newscenter/advancing-our-mission-through-academic-excellence/) | 2026-12-30 |
| [Mānoa earns all 25 first-place votes in college volleyball poll](https://kitaalef.com/en/news/manoa-preseason-votes) | [University announcement](https://www.hawaii.edu/news/2026/12/31/warriors-avca-preseason-poll/) | 2026-12-31 |
| [How local language became part of a heart health course](https://kitaalef.com/en/news/manoa-community-pilot) | [University announcement](https://www.hawaii.edu/news/2026/12/29/indigenous-cultural-practices-heart-health/) | 2026-12-29 |
| [Which year belongs on a university photo of the week?](https://kitaalef.com/en/news/hawaii-photo-dates) | [University announcement](https://www.hawaii.edu/news/2026/12/28/uh-images-of-the-week-2026/) | 2026-12-28 |
| [Six Elon students recognized for undergraduate research](https://kitaalef.com/en/news/elon-research-award-dates) | [University announcement](https://www.elon.edu/u/news/2026/12/31/six-elon-students-earn-ncicu-undergraduate-research-award/) | 2026-12-31 |
| [What five basketball interns learned away from the court in Italy](https://kitaalef.com/en/news/pistoia-game-night) | [University announcement](https://www.elon.edu/u/news/2026/12/30/pistoia-basket-partnership-opens-new-doors-for-elon-students/) | 2026-12-30 |
| [Burlington science café puts field notes and classroom statistics on the calendar](https://kitaalef.com/en/news/burlington-science-cafe) | [University announcement](https://www.elon.edu/u/news/2026/12/30/tectonic-plates-alamance-countys-science-cafe-spring-2027-events/) | 2026-12-30 |
| [Three North Carolina schools host English classes for parents](https://kitaalef.com/en/news/elon-parents-english) | [University announcement](https://www.elon.edu/u/news/2026/12/30/it-takes-a-village-project-builds-community-through-english-language-learning/) | 2026-12-30 |
| [What 5,000 posts and a set of faculty interviews reveal about AI](https://kitaalef.com/en/news/elon-ai-interviews) | [University announcement](https://www.elon.edu/u/news/2026/12/28/new-elon-journal-issue-explores-political-communication-and-artificial-intelligence/) | 2026-12-28 |
| [Elon’s new business center asks who feels the effects of a decision](https://kitaalef.com/en/news/elon-business-decisions) | [University announcement](https://www.elon.edu/u/news/2026/12/28/introducing-elons-center-for-humanity-in-business/) | 2026-12-28 |

Every edition carries the visible and structured byline KitaAlef Team. The education desk wrote all four versions and the classroom activities. Each illustration is an original drawing in the repository. The normal renderer applied the KitaAlef mark. All 40 live WebP files matched the local crops byte for byte. The article dates come from publication, independently of the sources’ announcement dates.

Checks included 59 debt-free squares and 41 others without assigning every borrower to the federal-loan group. The volleyball ranking gaps are 500 − 456 = 44 and 456 − 445 = 11. The science café exercise leaves 60 − 18 − 12 = 30 minutes. Waiting for the later delivery costs 110 − 90 = 20 shekels. Its possible effect on pedestrians remains a question to investigate.

## Release and editorial holds

Both branches started at `4ca28132`, with the prior worksheet changes live at `9e4fb914`. No open daily-news55 PR or outstanding translation was found. The two regular merges preserved the existing queue and rollback history.

- [#848](https://github.com/oraskdev/eshkol/pull/848) deployed as `03f6f94e`. It enabled three reviewed university feeds. Elon local timestamps must match the feed instant in North Carolina, the page date, headline and dated URL. Both occurrences of a repeated hour are held. Nine reports passed production checks.
- UCF's digital panel matched the primary page and feed in isolation. Production reported “record under review or source changed”. The exact conflicting field remains unknown. All four URLs returned 404. Preserve the hold and compare the stored source, review state and timestamp with the publisher before reconsidering it.
- [#849](https://github.com/oraskdev/eshkol/pull/849) added the independent business education report. The existing runner published it on release `3e4d957c29063ff4da411362de34fcea659b7a2d` (dep-dcs40htbedkc73dr6pkg). No override, new worker, spending change or direct production write was used. The isolated test used a mismatched timestamp to verify the gate. It does not diagnose the live UCF record.

The two feed sweeps read 124 of 129 publisher feeds. The trend check returned 7 terms with no matching candidate. The ten published primary pages and feed entries passed a further check after deployment. Beit Berl fetch failures continue to produce an aggregate job error despite successful individual publications. Winnipeg and Al-Qasemi returned HTTP 403 at the robots check. Preserve earlier Stockholm and other holds. Check scheduled evidence refreshes, correction and withdrawal outcomes in the next run.

## Verification and discovery

Both builds passed type checking, all 2,631 tests, preparation of 7,041 protected printables and the [first](https://github.com/oraskdev/eshkol/actions/runs/53213222423) and [second](https://github.com/oraskdev/eshkol/actions/runs/53218158763) browser and installed-PWA workflows. No worksheet files were changed. The live coverage response hash still matches the prior worksheet receipt.

All 44 live paths passed direct discovery. Checks covered titles, descriptions, visible copy, sources, dates, self-canonicals, indexing directives, reciprocal hreflang and four RSS feeds. Searches for Rochester reached the report in each locale and filtered results stayed noindex. Each news catalog linked all ten reports. All 10 related lessons were canonical and present in the learning sitemap.

All 14 regular maps contained 13,391 distinct URLs including 572 news editions. The separate rolling map had 84 entries at 2027-01-02T00:57:49.965000+00:00, all within 48 hours. At the earlier check the rolling map held 120 entries. Older editions expired while all 40 January 2 entries remained. All 40 new editions had matching modification dates in both maps. Across the inventory 391 URLs lacked lastmod. Do not invent dates for them. All 76 held paths were absent and returned 404.

The five linked homepage counts matched the public inventory of 2,138 lessons, 7,143 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. Accepted counts exclude unreviewed content. The progress API reported 2,246 guides, 2,138 lessons, 1,100 detailed explanations, 53,539 worked exercises, 330 tools and games, 300 calendar and institution pages and 12,176 public pages excluding news.

Browser checks covered 320, 390, 430, 768 and 1440 px locally and live. The main-content accessibility scan at both extremes reported no violations. Each edition produced a readable A4 PDF. Synthetic guest, teacher, admin and super-admin checks included exports and five reporting periods. Only the super-admin could see national measures. All 18 anonymous live probes withheld data and returned no-store and noindex. Authenticated production views and external alert or report delivery remain unverified.

## Provider receipts

IndexNow returned HTTP 200 for ten four-URL publication requests. The release crawls verified 13,387 and 13,391 canonical URLs. Release submissions covered 36 and four URLs respectively, most recently on January 2 at 00:58 UTC. Treat these as overlapping delivery evidence. Separate catalog receipts are tied to activity revisions. No matching receipt for this publication update was observed for the four catalog URLs. Keep them under review. The latest observed sitemap job at 2027-01-01T14:08:46.107293996Z reported “Search Console sitemap resubmit submitted 9 sitemap(s)”. The latest aggregate Google inspection log at 2027-01-02T00:23:54.765489401Z reported “SEO coverage done 147 inspected 50 IndexNow 7330/13387 indexed”. Neither provider confirms indexing of any new edition. Retain all 3,056 paths for the existing inspection workflow, prioritizing the new editions and high-impression queries with few clicks. GA4 reported api-disabled. Traffic attribution remains open.

## January 3 research only

- [uh-annual-recap](https://www.hawaii.edu/news/2026/12/28/top-uh-stories-in-2026/). Trace the college tree-planting anniversary back to the original campus announcement. Separate this week’s retrospective from the historical event.
- [uh-leadership](https://www.hawaii.edu/news/2026/12/28/top-leadership-stories-2026/). Read the tuition schedule in the linked regents decision. Separate the two-year freeze from the full duration of the schedule.

Recheck freshness, source changes, duplicate coverage, available translations and remaining daily slots before publication. These leads are outside the publication queue and have no completion credit.
