# Grade 1 number bonds and public discovery
14 December 2026 · Tested locally · Awaiting deployment

## What children can do

In [אוטובוס העשר](/games/ten-bus), children count empty seats, try a passenger group and correct their choice. Two rows of five show why a group fits or why someone waits. Nine trips cover each positive split of ten. A family discussion asks what happens when eight cats meet five rabbits. The Grade 1 hub leads to the game.

The two existing Grade 1–2 lessons now offer twelve new Hebrew tasks each. They include prompts, hints, protected answers and worked reasoning. The work starts with completing ten and moves to adding the remainder or subtracting in two steps.

- `/learn/make-ten-bridge-addition`
- `/learn/subtract-down-through-ten`
- `/games/ten-bus`
- `/parents/kita-alef` links to the game.

[Department for Education, Year 1 mathematics](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#year-1-programme-of-study) covers number bonds and related subtraction facts within 20. This is an external age reference. Israeli worksheet eligibility remains unchanged.

## Release evidence

Both GitHub tips began at `89e0528a7a62c340c1b7f38a03858b9c119bf7f6` with no open pull requests. [Game change #526](https://github.com/oraskdev/eshkol/pull/526) at `c3438d2fa2962dcbcede112a5f67ca013479bcc3` passed [public browsing and installed PWA](https://github.com/oraskdev/eshkol/actions/runs/49259772031/job/151550525964). Handoff merge `023d7eee79b7685c20779a1163fee61071163e2d`.

The Render service still reported `63c26ee93e4a2a3fd12abeda298bddc5e61b3f3c` for deployment `dep-dcf80md9el5s73a2nc1g`. The later deployment `dep-dcfbmq0u01pc73b65se0` failed on exhausted build minutes. No billing, queue or rollback change. Recheck which commit is serving before crediting any work.

| Check | Result |
|---|---|
| Game branch | Production Next build, TypeScript and 1,443 tests passed. The first run flagged five untranslated labels. English, Arabic and Russian follow-up copy now passes. The game prompts are Hebrew. |
| Game | All nine rounds at 320, 390, 430, 768 and 1440 px with high and low attempts, keyboard, undo and reset. No scoped axe violations or overflow. Authenticated server win in 17 moves. Guest action 401, invalid and cross-account moves 400. |
| Practice | tests/primary-practice.test.ts independently calculates answers. Ten browser journeys opened 120 hints. Each local signed PDF had 8 pages. Checked prompts, answers, explanations, 16 watermarks, 16 decoded lesson QR links and both first-page previews. Owner 200, logged out 401 and other account 403. |
| Current production | Both signed lessons still have 2 pages each. Four watermarks and QR links, previews and access checks passed on the prior release. All 31 catalog games were canonical. The sitemap index, 14 content maps and the language map passed schema checks. |
| National reporting | Local growth page and CSV returned 307/307 for guests, 404/403 for ordinary admins and 200/200 for national admins. Private no-store responses. Synthetic GA4, Bing and Search Console comparisons passed at all five widths. Two isolated job cycles produced closed daily and weekly reports and a threshold alert without duplication. Live delivery remains unverified. |

## What is still missing

The live homepage at 2026-12-14T09:48:29.559Z showed 25 games for 31 distinct playable URLs. The other four matched 2,030 lessons, 5,624 worksheets, 2,249 magazine articles and 400 coloring pages. The separate reviewed guide count is 2,238. The test build shows 32 games across the homepage, directory and progress API. Its isolated database has different lesson, worksheet and magazine inventories.

The live acceptance totals include 301 tools and games, 1,025 detailed explanations, 300 calendar or institution pages and 10,512 useful pages excluding news. Only 2,989 of 50,000 worked exercises qualify. The remaining gap is 47,011. Each game is one page. Rounds and hints earn no additional exercise credit. This change adds zero to live totals until verification. The worksheet track owns the remaining 1,304 of 2,548 eligible difficulty cells, including 355 empty cells, under age-matched-source-v1.

The production runner logged sitemap submission at 06:30 UTC. This cannot establish indexing or authorize another identity. A separate read-only Google service account test for 7–13 December authenticated, then received HTTP 403 for GA4 and both Search Console property forms. Check property access separately for the supplied account and deployed identity. Compare the same dates, GA4 sessions and Search Console Web impressions only after successful reads. Bing data and consented local traffic have separate meanings. At 09:50 UTC the news runner had 23 held topical candidates, including 16 exhausted and 7 drafts. Recheck fresh sources and retry eligibility before publication. None count as published news.

## Release procedure

Follow [the standing SEO rules](../AGENTS.md). All eight family landing pages in the browser check returned 404 on the live release and 200 with matching canonical URLs in the build. Do not send traffic to those destinations before verification. The discovery check failed against the old production counters and passed on the new local build. Re-run it with all affected paths after deployment and check the new PDF versions again. Save Google and Bing submission receipts and verify indexed coverage separately. Both existing automations now retain unresolved checks without duplicating jobs.

Tagged adult outreach must use non-personal campaign labels. The paid-traffic change recognizes explicit paid search and social media tags before referrers. Ad storage, ad user data and personalization remain denied. No purchases, new pixels, ad network or child targeting. The app terms currently promise an ad-free app.

## Release branch checks

TypeScript and 1,444 tests passed with the new attribution test. A first repeat of the suite hit the local storage reserve during isolated image tests. Removing the disposable local build output restored space. The reserve and spending gates stayed intact. All 11 requested HTML pages passed the discovery check, including eight family destinations. The eight tagged variants kept clean canonicals and all three advertising permissions denied by default. The read-only Search Console site list succeeded but returned no matching KitaAlef property for the supplied reporting identity.
