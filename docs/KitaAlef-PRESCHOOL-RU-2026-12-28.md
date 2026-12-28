# Russian preschool math · December 28, 2026

The [Russian hub](https://kitaalef.com/ru/russian#preschool) now starts its catalog with three activities for families. They can jump directly to preschool, school or worksheets. Each lesson includes an example, a worked problem, a printable lesson with answers and three rounds with feedback. The child can point while an adult reads aloud. The activity stores no progress or personal details.

| Lesson | Age | Practice |
|---|---|---|
| [Counting once](https://kitaalef.com/learn/ru-preschool-count-once) | 4–5 | Move each toy once, count scattered stars and check the total after rearranging objects. |
| [Matching pairs](https://kitaalef.com/learn/ru-preschool-match-pairs) | 5–6 | Match one object from each group and count what remains. |
| [Repeating patterns](https://kitaalef.com/learn/ru-preschool-repeat-a-pattern) | 4–5 | Continue a pair, repair a missing term and translate movements into shapes. |

The [Institute of Education Sciences guide](https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/early_math_pg_111313.pdf) covers ages 3–6. Recommendations 1 and 2 support one-to-one counting, comparison and patterns. Two downloads matched the recorded digest. The Russian examples and activities are original. Tests counted diagram symbols, calculated differences between rows and reconstructed missing terms from the first pair.

## Release and acceptance

[PR 770](https://github.com/oraskdev/eshkol/pull/770) merged normally into the Render branch. Handoff advanced to the same commit. Both started at 3cbdbf04, six evidence files beyond the previous live release 066d4249. Render deployment dep-dcp6sfs9v7es73ebs4n0 went live at 14:27 UTC. The public progress endpoint and release crawl confirmed d79fa7bac4b674bbae5c6ab6dbd6bdf9d24fcc64. Conflicting worksheet PR 724 remains separate. No daily-news55 PR was open. [Dated release evidence](../content/completion/preschool-ru-dec28-live.json) includes the checks and unresolved paths.

- TypeScript, 2,135 tests, production builds and [browser CI](https://github.com/oraskdev/eshkol/actions/runs/52309447416) passed. The first translation test flagged an age selector in the hub text. The selector now belongs to the catalog helper. Removed a duplicate citation that displayed a Hebrew heading.
- All seven public pages fit at 320, 390, 430, 768 and 1440 px. Keyboard retry, correct answer, progression, focus and replay passed for all nine rounds. Axe found no violations in the added sections at 320 and 1440 px. Native-language and full assistive technology review remain open.
- All six signed PDF pages in the isolated production build carried the expected QR. Guests received 401, another account received 403 and the owner received 200 with no-store and noindex. Live guest requests returned 401. All three live watermarked preview QRs decoded correctly. Two previews matched byte for byte. The pairs preview had a small raster difference with the same text and QR.
- In the isolated build the national dashboard and CSV were available only to a super-admin. An ordinary admin received 404 and 403 respectively. Teachers and guests were redirected. Twelve live anonymous report checks redirected to login with noindex. No authenticated production session was available to check protected downloads, private analytics or external provider metrics.
- Production now lists 138 Russian lessons and 270 Russian worksheets on all four localized hubs. All three lessons appeared in catalog searches with noindex results. Existing worksheet assignments and eligible coverage remained unchanged. The homepage matched 2,109 lessons, 7,081 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. Detailed explanations reached 1,028 and public pages excluding news reached 12,085. The nine rounds did not increase the reported 53,539 worked exercises.

## News and discovery

Both Jerusalem-day checks found ten distinct reports with ten editions each in Hebrew, English, Arabic and Russian. Shortfall zero. All 40 editions passed the visible and structured KitaAlef Team credit, source, body, metadata, dates, reciprocal language, RSS, regular and 48-hour sitemap checks. All 40 image variants matched locally rendered assets. Print checks passed for all 40 editions. Primary feed, source-page and lesson checks passed for the ten stories. The four held reports remain unpublished. No additional story, job or billed call was needed.

For December 29, recheck the UNCG report on processing times before 14:54 UTC. The Beit Berl page returned 200 from this workspace and still needs a production-network check. The puzzle call and Hawaii courses retain conflicting timestamps. None of the three rescored leads matched the ten available trend phrases. Do not publish a lead without a fresh source and duplicate check.

All 15 current sitemap children and 51 requested URLs passed discovery. The seven revised pages had December 28 lastmod, direct 200 responses, self-canonicals and matching metadata. The release crawl verified 13,080 canonicals at 15:01 UTC. IndexNow logged three submitted URLs without individual paths. No Bing reporting key was available. Search Console logged nine sitemap submissions at 11:25 UTC. Its 02:50 UTC summary recorded two inspections and 7,138 of 13,075 indexed sitewide before release. No individual Google indexing verdict is established. Carry 2,341 active paths and 299 additional unresolved URLs forward within the existing quotas.

The remaining platform requirements stay open in the master tracker, including authenticated production acceptance, external provider reconciliation, report delivery, accessibility and content quality reviews. No worker, budget, rollback or access policy changed.
