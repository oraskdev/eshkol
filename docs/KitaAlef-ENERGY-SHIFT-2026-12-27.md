# Hourly electricity use and News catalog inspections · December 27, 2026

[עברית](https://kitaalef.com/news/science-fair-alumni-grid-questions#energy-shift) · [English](https://kitaalef.com/en/news/science-fair-alumni-grid-questions#energy-shift) · [العربية](https://kitaalef.com/ar/news/science-fair-alumni-grid-questions#energy-shift) · [Русский](https://kitaalef.com/ru/news/science-fair-alumni-grid-questions#energy-shift)

[PR 758](https://github.com/oraskdev/eshkol/pull/758) · [Dated measurements](../content/completion/energy-shift-dec27-live.json) · [Master tracker](../content/completion/master-operations.json)

## Can the peak fall while the total stays the same?

The [Society for Science article](https://www.societyforscience.org/blog/society-alumni-forbes-under-30-2027/) introduces two questions about electricity networks. The classroom exercise uses invented hourly readings. It suits learners who can read a table, add two-digit numbers and compare equal intervals. A machine runs once for a full hour, adding 4 kWh to the reading for that hour.

| Start | 08:00–09:00 | 09:00–10:00 | 10:00–11:00 | Highest hour | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| Machine off | 8 | 10 | 6 | 10 | 24 |
| 08:00 | 12 | 10 | 6 | 12 | 28 |
| 09:00 | 8 | 14 | 6 | 14 | 28 |
| 10:00 | 8 | 10 | 10 | 10 | 28 |

Ask pupils to cover the last two columns, calculate each answer and mark both hours in the tie. Starting at 10:00 achieves the lowest possible peak. The middle hour already uses 10 kWh before the machine runs. Moving the run cannot reduce that baseline. These are equal-hour energy totals. They do not establish instantaneous power or a bill saving.

The comparison is part of one existing report in four languages. It adds no standalone page or publication slot. The source digest gates the exercise and its translated discovery links.

## National reporting

The News catalog view separates current inspections, earlier records, uncertain timing, failures and missing records. With a date-only revision, a crawl on that date cannot prove which copy was seen. A failed attempt hides the previous crawl time and canonical choice. Only stored records are read. No inspection request is made by opening the panel.

All 12 guest requests to national reports and exports redirected to login with noindex and no CSV. A synthetic four-language example passed keyboard and layout checks at 320, 390, 430, 768 and 1440 px. Live national and classroom administrator acceptance, including CSV contents, remains open.

## Release and public results

Both branches started at 0fad06c5, a verification-only merge above ece9e0f4. The latest saved feed showed ten reports in all languages. Only worksheet PR 724 was open. No daily-news55 PR was pending. The regular merge reached both branches. Render deployment `dep-dcon1r7b9u1s73f9rb20` went live at 20:34:04 UTC on `72b59961c8619ad1f265786e210adf73c4d586d5`.

The Cloud shell failed to connect. Separate GitHub Actions checkouts ran the [production build and browser suite](https://github.com/oraskdev/eshkol/actions/runs/52162276413/job/161297759012) and [read-only verification](https://github.com/oraskdev/eshkol/actions/runs/52167461949/job/161314442421). Both passed. [Verification PR 759](https://github.com/oraskdev/eshkol/pull/759) closed without merging its temporary runner.

- The public endpoint confirmed the commit before and after checks at 20:46–20:48 UTC. Each language had 84 catalog entries, ten published today, ten in today's RSS results and ten in the 48-hour news map for the Jerusalem day. No translation was missing. The cap was full.
- The regular News map contained 336 editions and the recent map contained 40. All 40 daily articles passed checks for metadata, original publication time, visible and structured KitaAlef Team bylines, self-canonicals, reciprocal alternates and citations. All 30 existing image URLs served WebP data. Twenty withdrawn and twelve unpublished paths remained outside News and returned 404.
- Localized searches linked to the exercise and the article and remained noindex. The four article revisions matched 19:47:35 UTC in structured data and both News sitemaps. Public discovery passed for the eight affected URLs, the sitemap index and all 15 children.
- Homepage counters matched 2,104 lessons, 7,081 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. The separate acceptance totals were 2,246 guides, 2,104 lessons, 53,539 worked exercises, 1,025 detailed explanations, 330 tools and games, 300 calendar and institution pages and 12,080 useful non-news pages.
- The production browser exercised all three schedules and the tied maximum at five widths per language. Four isolated A4 exercise PDFs each fit one page with the expected 10 and 28. The test build passed desktop, mobile, installed PWA, action gate, PDF and classroom isolation checks. Twelve focused tests passed. The full Vitest suite, physical printing, assistive technology and live signed article PDFs were not rechecked.

## Source review and December 28 leads

Nine of ten source checks matched, including the revised article. The [Milgo page](https://www.mta.ac.il/milgo_scholarship) matched at 19:07 UTC in the preceding run. The 20:48 UTC checker returned a hold without a specific cause or HTTP code. The four Milgo editions were already live. Recheck publisher permissions, availability and original text before any revision or reuse. No Milgo claims changed. None of nine usable trend terms matched today's headlines.

- [Al-Qasemi mural](<https://www.qsm.ac.il/%d9%85%d8%ac%d9%85%d8%b9-%d8%a7%d9%84%d9%82%d8%a7%d8%b3%d9%85%d9%8a-%d9%84%d9%84%d8%ba%d8%a9-%d8%a7%d9%84%d8%b9%d8%b1%d8%a8%d9%8a%d9%91%d8%a9-%d9%88%d8%a2%d8%af%d8%a7%d8%a8%d9%87%d8%a7-%d9%8a%d8%ad/>) returned HTTP 403. Keep on hold pending access, novelty and source checks.
- [Berkeley commencement](<https://news.berkeley.edu/2026/12/21/at-winter-commencement-2026-graduates-are-encouraged-to-honor-their-kuleana-and-illuminate-others/>) was reachable. Verify attribution before the seven-day cutoff at 20:33:59 UTC on December 28.
- [University of Georgia](<https://news.uga.edu/end-of-snap-expansion-linked-to-increased-child-abuse/>) was reachable. Review the paper and age suitability. Distinguish reports from confirmed outcomes and exclude personal cases.
- [Shenkar](<https://www.shenkar.ac.il/blog/joy-of-the-unknown/>) was reachable. Check the event date and distinguish the selection from the full archive.

No lead was scheduled or published. Recheck dates, corrections, duplicates and illustration rights before considering any of them.

## Provider evidence

Render verified 13,035 canonical URLs at 21:07 UTC. IndexNow returned HTTP 200 for the four updated articles and four News catalogs with matching modification dates. The Search Console job submitted nine sitemaps at 10:49 UTC before deployment. Its earlier 04:00 UTC snapshot reported 7,010 indexed out of 12,938. Per-URL Google indexing and traffic for these revisions remain unconfirmed. Keep all 2,261 paths in the capped inspection workflow.

At 20:36 UTC GA4 reported api-disabled. Bing Webmaster reporting lacked a configured key. Report and alert checks completed. Delivery and resolution remain unverified. No spending limits, subscriptions, worksheet edits or scheduled jobs changed.
