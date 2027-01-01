# Scholarship questions and supporting-source checks

January 1, 2027 · Asia/Jerusalem · [PR #836](https://github.com/oraskdev/eshkol/pull/836) · [Browser checks](https://github.com/oraskdev/eshkol/actions/runs/53071447727) · [Evidence](../content/completion/scholarships-jan01.json)

## Publication

At 01:41 UTC both branches were at c7b51947. The public release was 7456c15b from #835 with nine reports in all four languages. The later commits recorded evidence only. The daily-news55 work had merged in #544. The separate road safety PR #724 was still open. The previous checklists retain older URLs and editorial holds.

Regular merge 6d7158b1764460a2400347e5fc023476d66f2936 reached the Render branch and handoff. dep-dcrgjprncjis73bnefqg served that release. At 2027-01-01T02:54:27.004230+00:00 the feed and public HTML confirmed ten stories, ten editions each in Hebrew, English, Arabic and Russian and zero missing translations. Winnipeg remained unavailable after the publisher’s robots endpoint returned HTTP 403 to the worker. Its four URLs remained absent from search discovery. No change to the ten-story cap, retry policy, publishing permissions, spending limits, worksheet batches or rollback.

The [University of Utah account](https://attheu.utah.edu/facultystaff/humans-of-the-u-moises-santiago-gonzalez/) dated December 28 describes a graduate’s experience combining a scholarship, grants and merit aid. The four editions focus on asking about eligibility and renewal. They omit sensitive details and distinguish a fictional calculation from the graduate’s experience. Paying 8,000 less 5,000 and 2,000 leaves 1,000. Keeping only the larger award leaves 3,000. Linked practice covers [claims and evidence](https://kitaalef.com/learn/reading-claims-evidence).

[Hebrew](https://kitaalef.com/news/utah-scholarship-questions) · [English](https://kitaalef.com/en/news/utah-scholarship-questions) · [Arabic](https://kitaalef.com/ar/news/utah-scholarship-questions) · [Russian](https://kitaalef.com/ru/news/utah-scholarship-questions)

## Seven completed days

The national dashboard and CSV summarize matching pairs of stored source records by Jerusalem publication date. A report counts once across languages. Days without publications and days without a second-source requirement are distinguished on screen. The summary measures saved evidence at publication. It cannot establish current website availability.

In isolated PostgreSQL, a simulated Winnipeg refusal left room for the Utah article. Ten stories passed the existing checks. We moved test records into a prior day, removed one evidence pair and saw the same ten publications, five requiring a second source, four matches and one gap in the report and CSV. Only the test super-admin had access. Guest, teacher and classroom admin requests were denied. The stale link returned 409 for the test super-admin. All 17 live anonymous checks withheld private data with noindex and no-store. Authenticated live access and actual report delivery remain unverified.

## Acceptance and indexing

Render prepared 7,027 protected originals and previews. The production build, TypeScript, 2,432 tests in 248 files and the browser and installed PWA workflow passed. The existing custom route count warning remains. The four catalogs and four new pages were checked at 320, 390, 430, 768 and 1440 px. Automated accessibility checks covered the main content at the narrowest and widest widths. The live Hebrew preview returned HTTP 200 with noindex, nofollow and noarchive. It matched the PDF raster and the QR footer decoded to the canonical article. Browser PDFs covered all four languages. Chromium used a certificate override in the test environment. Independent live HTTP checks verified TLS. Physical devices and printing were not tested.

All four archives contained the same 133 reports. The regular news sitemap carried 532 editions. The rolling 48-hour Google News sitemap carried 80. We checked all 40 current editions for visible and structured KitaAlef Team bylines, body, title, description, citations, language links, timestamps, RSS, sitemap entries and images. The original scholarship illustration uses the existing watermark renderer. All four crops matched independent renders. The 68 older held paths remained absent.

The 14 regular sitemaps contained 13,334 unique URLs. The rolling news feed reused those canonicals. Discovery covered 147 pages. All 139 previously reachable non-catalog revisions retained their sitemap dates. The four catalog dates matched the newest publication at 02:21:30 UTC and the four article dates matched their modification at 02:22:02 UTC. Homepage counts matched 2,135 lessons, 7,129 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. The separate acceptance inventory counted 2,246 guides, 1,058 detailed explanations, 53,539 exercises, 330 tools and games, 300 calendar and institution pages and 12,159 public pages outside News. Item-level acceptance and 64 English explanation gaps remain open.

The worker received HTTP 200 from IndexNow for all four new URLs at 2027-01-01T02:22:03.175984484Z. Keep the prior inspection lists of 2,604 and 253 URLs plus 79 additional paths in the evidence. No individual ranking or indexing claim follows from these receipts.

At 02:53:56 UTC the production crawler verified all 13,334 canonical pages on release 6d7158b1. The release job logged four IndexNow submissions at 02:53:59 UTC. At 02:54:22 UTC the coverage job recorded five URL inspections and four IndexNow submissions. These counts can overlap the publication ping. The rolling snapshot classified 7,320 of 13,334 as indexed, leaving 6,014 without confirmation. The aggregate provides no individual verdict for the four new paths. The last recorded Search Console submission covered nine sitemaps on December 31 at 13:15 UTC. The runner observes a 24-hour minimum and checks at most once an hour. No new sitemap submission was due. GA4 reported api-disabled. The report and alert checks ran at 02:21 UTC. Delivery was not observable.

## Next editorial checks

The review covered 57 feeds and 39 candidate links. None matched the nine usable Israel trend phrases. Four December 31 Hawaiʻi correction checks remain on hold after HTTP 503 on robots. The education job also reported an aggregate error. Three Beit Berl checks failed to fetch and two Qasemi checks returned robots HTTP 403. Keep those separate holds. Recheck source freshness, rights and the daily count before using any lead. Nothing was scheduled for January 2.

* [UCF’s proposed CES demonstrations](https://www.ucf.edu/news/tomorrows-world-today-ucf-showcases-the-future-of-ai-healthy-aging-at-ces-2027/) could support a lesson on distinguishing announcements from observed results. [Event website](https://www.ces.tech/). Publisher approval is outstanding.
* [Clemson’s history](https://www.clemson.edu/emerituscollege/about/history.html) can help distinguish an invitation from actual attendance. The [profile](https://news.clemson.edu/a-giant-both-in-and-of-clemson-history-dr-jerome-vincent-jerry-reel/) overlaps earlier coverage of the same historian. Require a distinct development.
* The [Milwaukee telescope notice](https://uwm.edu/news/uwm-professor-speaks-on-the-collapse-of-one-of-the-worlds-greatest-telescopes/) needs an accessible primary engineering record. The documentary lead needs a verified transcript. The USC page check failed again.
