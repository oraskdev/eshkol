# Russian preschool geometry and measurement · December 28, 2026

[PR 772](https://github.com/oraskdev/eshkol/pull/772) added three Russian lessons to the [preschool catalog](https://kitaalef.com/ru/russian#preschool). A parent can read each question aloud. Children can point to the answer, ask for a hint and try again. The diagrams have spoken descriptions. None of the nine rounds stores a child's progress.

| Age | Activity | What the child checks |
| --- | --- | --- |
| 3–4 | [Above and below](https://kitaalef.com/learn/ru-preschool-above-below) | Find the named shape first, then look above or below it. Check again after the shapes exchange places. |
| 4–5 | [Turn a triangle](https://kitaalef.com/learn/ru-preschool-turn-a-triangle) | Trace three straight sides. Compare a triangle with a square resting on one corner. |
| 5–6 | [Measure paths](https://kitaalef.com/learn/ru-preschool-measure-paths) | Compare aligned rows of equal tiles, fill a gap and find the difference in length. |

Recommendation 2 in the [Institute of Education Sciences guide](https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/early_math_pg_111313.pdf) covers these skills for ages three to six. The guide matched the recorded SHA-256. The activities, examples and worked solutions are original. Tests independently checked the order of the shapes, number of edges and tile counts. All six preschool lessons now use consistent shapes and spaced controls.

## Release and evidence

Both branches began at `35ccd3b2`, six evidence files ahead of the previous worksheet release `eed9fe22`. Regular merge `d5b058d7c1b36bb96e1a160057383301ddc77c9c` reached both branches. Render deployment `dep-dcp9klc9v7es73eh7fb0` went live at 17:35 UTC. The [public API](https://kitaalef.com/api/editorial/progress) confirmed the commit before and after verification. [Worksheet PR 724](https://github.com/oraskdev/eshkol/pull/724) remains separate. Public worksheet assignments and eligible subjects matched the prior release, with all 2,484 cells satisfied. No billing, job, access, rollback or queue changes.

- The production build and [desktop, mobile and installed PWA workflow](https://github.com/oraskdev/eshkol/actions/runs/52343049880) passed. The local news-header test initially lacked Node's AsyncLocalStorage global. With the existing local preload, 2,139 tests in 197 files passed.
- All four localized Russian catalogs listed six preschool and 135 school lessons plus 270 worksheets. All 18 rounds passed keyboard checks for retry, correct feedback, next, restored focus and replay. All ten pages fit 320, 390, 430, 768 and 1,440 px. Axe found no violations in the tested activity and catalog regions at both extremes. The live browser rerun used the configured certificate trust store.
- Local signed PDFs had two pages each, with watermarks, correct answers and six matching QR footers. Each live first-page WebP decoded to its lesson URL. One preview matched byte for byte. The other two showed a different order of the same answer choices, consistent with the print renderer's shuffle. The keys give answer text. Production guest actions and files returned 401. Local owner requests returned 200 with no-store and noindex, other accounts 403 and guests 401.
- Twelve live anonymous administration checks required login and returned no export. In the isolated build, only the super-admin accessed the national dashboard and CSV. Both local bootstrap passwords were disabled and the temporary seed log removed. Authenticated production access, physical printing and independent native-language review remain unverified.

## Daily News

Checks before and after deployment found ten distinct December 28 reports by Jerusalem date. Each of the Hebrew, English, Arabic and Russian catalogs linked all ten, with 94 unique visible stories per catalog. The daily shortfall was zero in each language. All 40 editions passed the body, visible and structured KitaAlef Team credit, title, description, citation, dates, reciprocal alternates, print, RSS, regular and 48-hour sitemap checks. All 40 image variants matched the local assets. Ten primary feeds, source pages and related lesson references passed. The four held stories stayed unpublished. No extra story or worker was added.

For December 29, recheck the [UNCG lead](https://www.uncg.edu/news/two-awards-recognize-adwoa-arhins-impact-on-international-enrollment/) before 14:54 UTC and verify duplicate and correction status. A useful angle is comparing document processing intervals without promising a visa outcome. Keep the MAA and University of Hawaii leads on hold for timestamp mismatches. The prior Beit Berl access review remains pending. Nine usable Israeli trend phrases produced no match for the three rechecked leads. None was scheduled or published ahead.

## Discovery and remaining work

The homepage matched 2,112 lessons, 7,081 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. The acceptance API counts 2,246 guides, 1,031 detailed explanations, 53,539 worked exercises, 330 tools and games, 300 calendar and institution pages and 12,088 public pages excluding news. The nine new rounds are excluded from the exercise count.

All 15 current child sitemaps and 54 requested pages passed discovery. The new lessons have matching structured data, primary citations, reciprocal hub links, indexable self-canonicals, December 28 modification dates and noindex search results. The release crawler verified 13,083 canonicals at 18:09 UTC. IndexNow logged three submissions without individual paths. No Bing reporting key was configured. Search Console logged nine sitemap submissions at 11:25 UTC. The 02:50 UTC summary recorded two inspections and 7,138 of 13,075 indexed sitewide before deployment. No individual Google or Bing verdict was verified for these lessons.

The [dated evidence](../content/completion/geometry-ru-dec28-live.json) retains 2,345 active inspection paths and 298 other unresolved URLs. The [master tracker](../content/completion/master-operations.json) retains open platform work including provider reconciliation, alert delivery, authorized production role checks and content quality review.
