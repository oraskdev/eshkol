# What happens if the finish line moves one space?

[עברית](https://kitaalef.com/news/missouri-game-reconstructions#dice-lab) · [English](https://kitaalef.com/en/news/missouri-game-reconstructions#dice-lab) · [العربية](https://kitaalef.com/ar/news/missouri-game-reconstructions#dice-lab) · [Русский](https://kitaalef.com/ru/news/missouri-game-reconstructions#dice-lab)

The [University of Missouri story](https://showme.missouri.edu/2026/across-the-board-of-time/) describes how researchers reconstruct games. For grades 7–9 we introduce two invented classroom rules for a single roll of two independent fair dice. Neither rule is a claim about an ancient game.

Seven spaces from the finish, six of the 36 ordered pairs land exactly on it. The 15 pairs that go farther raise the chance of reaching or passing it to 21/36. Move the finish one space and the two probabilities become 5/36 and 15/36. The first falls by 1/36. The second falls by 6/36 because every roll totaling seven stops winning.

## Public verification

[PR #690](https://github.com/oraskdev/eshkol/pull/690) shipped the new activity and export on `10f9aad241cf23b102a585f5217fe34c15ef1ab6`. At 320 pixels the full article’s cell padding wrapped the star under two-digit exact results. [PR #691](https://github.com/oraskdev/eshkol/pull/691) scoped the padding and wrapping rules to the dice table. All twelve mobile retests kept the two-digit sum and star on one line at 320 pixels. Both releases passed the production build and desktop, mobile and installed-app checks. Both branches reached `beb740f6cce523cea060cdb7a862b471c87da62b`. Render `dep-dck94l0n74is739rdu6g` served that commit. The prior tracker and owner storage configuration are preserved. Render reported no HTTP 502 responses between 2026-12-21T02:05:51.555463Z and 2026-12-21T03:30:52Z. The type check, 102 targeted tests and all 1,750 tests passed.

The four catalogs link to the activity on the existing story. The link depends on the story being publicly available in the reader’s language. No new article or standalone tool was counted. Keyboard navigation reached the distance selector and worked solution at 320 pixels. For each distance d, the independent check counted 6 − |7 − d| exact finishes and used triangular numbers for the second rule. It verified all 36 sums and their marks at each of 11 distances in four languages at five widths, for 220 live checks. Both answers remained readable without scripts at 320 and 1440 pixels. Layout checks at 320, 390, 430, 768 and 1440 pixels found no horizontal overflow. Eight automated accessibility scans at 390 pixels reported no violations.

Each Hebrew news original passed the signed download check. The ten A4 pages had diagonal watermarks, logos, matching previews and correct QR destinations. Guests received 401 and another account received 403. The probability table is a web supplement. A separate offline teaching copy printed on one A4 sheet in each language.

## News and search

December 21 in Jerusalem already had ten stories and 40 editions at the start. The same ten slugs were public before merge and after both deployments. The shortfall is zero in all four languages. Each page matched its full text, visible and structured KitaAlef Team byline, metadata, canonical, five alternate links, publisher link and RSS entry. All 30 branded image variants passed. Each localized headline search returned its story and the filter page stayed noindex. The four catalogs and all four dice editions show December 21 revisions. Original publication times were preserved. None of the ten sampled trend terms matched these reports. The daily cap had already been reached.

The index and 15 child sitemaps passed validation. Comparing all 243 public article dates yielded 80 eligible URLs in the 48-hour window, with zero differences. The homepage matched 2,069 lessons, 5,944 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. The acceptance inventory separately counts 2,246 reviewed guides, 53,538 exercises, 1,025 explanations, 330 tools and games, 300 calendar and institution pages and 10,908 non-news pages.

Checked 15 sitemaps and 935 requested pages. Indexing unverified. The release crawler verified 11,747 pages at 2026-12-21T03:29:55Z. IndexNow acknowledged the four catalog paths with HTTP 200 at 2026-12-21T00:56:22.502Z on the earlier energy lab release. No fresh catalog receipt was observed. The 40 publication acknowledgments belong to [the earlier release](../content/completion/dec21-news-live.json). The automated IndexNow run logged zero submitted URLs at 2026-12-21T03:29:57Z. We have no separate acknowledgment for this change to the four article pages. Search Console last logged nine sitemap submissions at 2026-12-20T08:15:05Z. Through 2026-12-21 03:30:51 UTC, the inspection workflow logged 1200 checks on December 21 UTC. The latest aggregate, from before both releases, was 5,956 of 11,747 indexed at 2026-12-21T02:14:07Z. Keep all 936 URLs in the capped inspection workflow. Google and Bing indexing of this revision remain unconfirmed. GA4 returned `api-disabled`.

## National dashboard

National super-admins can export the public paths for today in Jerusalem with language, publication updates, revision dates, the latest stored inspection and crawl times in UTC, status and timing labels. The export reads local records at download time. It makes no Google requests. The file excludes provider URLs, titles, query text, account and classroom data. A crawl after an update alone cannot establish indexing.

Tests on a temporary database with simulated roles verified the CSV contents, disabled caching, noindex header, rejection of duplicate inputs, stale links after midnight and unavailable records. A non-super-admin was denied before reading the report. The link was reachable by keyboard at all five widths using synthetic data. Eleven anonymous requests to national and export routes were denied in production. A signed-in production super-admin session remains unverified. Alert and report checks ran, with no confirmation of external delivery.

## Carry forward

The preceding seven Jerusalem days had 49 of 70 editions in each language, a shortfall of 21 per language with no missing translations among published stories. All 16 unavailable URLs returned 404. Berkeley marker 6, Boise groundwater paragraph 2 and Córdoba paragraph 3 differed. Wi-Fi matched independently, while Render reported its publisher unavailable at 2026-12-21T03:30:11.337405549Z. Keep those holds separate. Of 137 education feeds, 102 passed the 48-hour health check. The [receipts](../content/completion/dice-lab-dec21-live.json) include ten December 22 leads with original links and classroom questions. Recheck them before writing. No next-day article was published.

The worksheet automation retains ownership of all worksheet batches. No budget, provider, worker, storage or rollback settings changed.
