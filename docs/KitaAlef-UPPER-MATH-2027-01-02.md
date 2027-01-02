# January 2, 2027 · Hebrew mathematics in grades 4–6

[PR #856](https://github.com/oraskdev/eshkol/pull/856) · [Live commit](https://github.com/oraskdev/eshkol/commit/783d3a85729f7b03812074ca85ca63e3351fc666) · [Evidence and inspection paths](../content/completion/upper-math-jan02.json) · [Shared tracker](../content/completion/master-operations.json)

All 39 Hebrew lessons classified as מתמטיקה for ד׳–ו׳ have a worked example. The exact subject and band matter. Individual grade labels, other mathematics subjects and other languages require separate review.

## Twenty questions learners can now work through

The 19 existing examples remained available. The other 20 lessons now link directly to an original problem with three steps and a self-check. Readers can test an answer another way, for instance by counting the remaining rows in a garden after subtracting a paved corner. The rounding lesson asks about both endpoints and the data lesson explains why an outlying time needs independent confirmation before it is corrected.

The [Department for Education programme of study](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study) informed the use of models for fractions, geometry, place value and measurement. The age assignment follows the published KitaAlef cohort. Probability and time offsets use explicit assumptions and small sets or fixed offsets for enrichment. The tasks make no assertion of equivalence to a particular Israeli grade standard.

| Example | Pages in A4 lesson print | Other lesson links |
| --- | ---: | ---: |
| [כמה מעלות נשארו לשתי כנפיים שוות?](https://kitaalef.com/learn/angle-around-point#worked-explanation) | 3 | 2 |
| [כמה דשא דרוש סביב רחבת הישיבה?](https://kitaalef.com/learn/composite-area-cut#worked-explanation) | 3 | 2 |
| [איזה מספר יוסתר מתחת לקובייה?](https://kitaalef.com/learn/cube-nets#worked-explanation) | 3 | 2 |
| [כמה חסר לתוצאה של הקבוצה השנייה?](https://kitaalef.com/learn/decimal-distance#worked-explanation) | 3 | 2 |
| [מה קורה לאפס שבין שתי ספרות?](https://kitaalef.com/learn/decimal-times-ten#worked-explanation) | 3 | 2 |
| [איזו ספרה חסרה בקוד?](https://kitaalef.com/learn/divisibility-by-three#worked-explanation) | 3 | 2 |
| [כמה צורות שונות אפשר לבנות משלושים אריחים?](https://kitaalef.com/learn/factor-pairs#worked-explanation) | 3 | 2 |
| [שחזור אורך סרט מן השארית](https://kitaalef.com/learn/find-the-whole#worked-explanation) | 3 | 2 |
| [כמה שתילים עדיין ממתינים לשתילה?](https://kitaalef.com/learn/fraction-of-set#worked-explanation) | 3 | 2 |
| [איזה חלק מהכרזה צבוע בירוק?](https://kitaalef.com/learn/fraction-times-fraction#worked-explanation) | 3 | 2 |
| [כמה ילדים לא בחרו באף סדנה?](https://kitaalef.com/learn/intersecting-sets#worked-explanation) | 3 | 2 |
| [איזה משקל ישלים ממוצע של עשרה גרמים?](https://kitaalef.com/learn/mean-balance#worked-explanation) | 3 | 2 |
| [מה הסיכוי שהחוגה לא תיעצר על כוכב?](https://kitaalef.com/learn/probability-complement#worked-explanation) | 3 | 2 |
| [מה יקרה לטווח אם יתקנו טעות רישום?](https://kitaalef.com/learn/range-outlier#worked-explanation) | 3 | 2 |
| [כמה קוביות חסרות למילוי התיבה?](https://kitaalef.com/learn/rectangular-prism-volume#worked-explanation) | 3 | 2 |
| [מהי המדידה הגדולה ביותר שעדיין תוצג כ־5.7?](https://kitaalef.com/learn/rounding-boundaries#worked-explanation) | 3 | 2 |
| [האם ירידה במחיר מספיקה לקניית ערכה נוספת?](https://kitaalef.com/learn/sensitivity-budget-exercise#worked-explanation) | 3 | 2 |
| [באיזה יום תתחיל שיחת הווידאו?](https://kitaalef.com/learn/time-zone-offset#worked-explanation) | 3 | 2 |
| [איזו אריזת עדשים זולה יותר לכל מאה גרם?](https://kitaalef.com/learn/unit-rate-price#worked-explanation) | 3 | 2 |
| [כיצד הצבע שכבר יצא משנה את הסיכוי?](https://kitaalef.com/learn/without-replacement#worked-explanation) | 3 | 2 |

We checked the arithmetic separately, including the upper rounding boundary, the shift across midnight, unit prices before rounding and the denominator after removing a card. Tests checked the final step against calculated values. No worksheet, exercise record or new lesson URL was counted for this change.

## Finding the next gaps

National super-admins can expand a group to see every missing lesson by title in its original language and follow its public link. The current catalog covers 2,138 lessons across 515 groups. The detailed explanation count rose from 1,143 to 1,163. Of the 975 remaining gaps in 337 groups, 59 are in Hebrew computational thinking for grades 9–12. The inventory measures content availability. It contains no class, student or account fields.

On the isolated production build we compared all 975 gap links, languages and titles with an independent catalog list. We also reconciled the unchanged seven-column CSV with all 515 groups and checked empty filters, expansion, the completed mathematics group, date ranges, the previous English panel and invalid export parameters. Empty or contradictory inventory stays unavailable. Only the super-admin downloaded the CSV. The ordinary admin received 403 on export, while teacher and guest requests redirected. All 19 anonymous checks in production withheld data with no-store and noindex.

## Release checks

Both heads started at 595ca7443c02db0ed0cd73d851ccc44e60ba0ecc. Only [the previous math report and receipts](KitaAlef-MATH-EXAMPLES-2027-01-02.md) were ahead of live e5ac1e0224f541470aefac6cda8c65b90be20a78. There were no open PRs, including daily-news55. Rechecked 21 previous revisions as well as the 19 pre-existing examples in this group. The regular merge reached both branches. Render dep-dcsf1c6c6qcc73b8faog went live at 2027-01-02T12:57:28.4619Z.

The production build and type check passed, including 7,041 protected printables and first-page previews. The [GitHub public browsing and installed PWA workflow](https://github.com/oraskdev/eshkol/actions/runs/53296267010) and all 2,670 tests in 259 files passed. The first type check caught a duplicate historical modification date on the budget lesson. We removed the superseded value. During A4 review we found that a list of quantities could be read in the wrong order in Hebrew. We associated each value with its label, adjusted related passages, then rebuilt and retested. The dashboard test checks the initial server-rendered groups, expands the full list and matches exact titles with optional vowel marks turned off. A broad text match initially selected geography and mathematics. The corrected check selects the exact mathematics label.

All 20 pages passed direct HTML, self-canonical, robots, title, description, heading, structured subject, level and language, exact-title catalog search and return-link checks. Filtered search results were noindex. Only these 20 entries changed in the learning sitemap. Their modification dates matched the structured date 2027-01-02T12:17:39.146Z. The worksheet coverage response retained its previous hash.

At 320, 390, 430, 768 and 1440 pixels, the right-to-left content fit within the page. The jump links worked by keyboard. Scoped accessibility scans at the narrowest and widest settings passed. Chromium A4 print output retained each new title, question, three steps and self-check locally and live. The PDF hashes refer to public page prints. Physical printing, device testing and signed production original downloads remain separate checks.

## Discovery and providers

All 67 requested discovery paths passed. The homepage matched 2,138 lessons, 7,143 worksheets, 2,260 magazine cards, 400 coloring pages and 60 games. The accepted inventory has 2,246 guides, 53,539 worked exercises, 330 tools and games, 300 calendar and institution pages and 12,176 public pages excluding news. All 14 regular sitemaps held 13,391 distinct URLs. The rolling News map is separate.

At 13:32:11 UTC on January 2 the production crawler verified 13,391 canonical URLs on this release. At 13:32:14 UTC the existing Bing IndexNow runner recorded HTTP 200 for 20 lesson revisions. Each of the 20 named paths matched the expected set. This is a submission receipt. No provider indexing decision is available for these changes.

The existing daily Search Console workflow last logged nine successful sitemap submissions at 2027-01-01T14:08:46.107293996Z. Inspection batches used the daily 1,200 allowance before this release. At 2027-01-02T03:25:51.729565062Z the last aggregate was 7,374 indexed out of 13,391. The 3,104 prior follow-ups already include today's editions and their catalogs. Carry all 3,124 paths forward with the 20 revisions. Verify each verdict and then compare impressions, clicks and GA4 outcomes for equivalent dates and properties. No per-page Google indexing or traffic is inferred from discovery or submission.

## News for January 2 in Jerusalem

All four editions were complete at intake and after deployment. Each of Hebrew, English, Arabic and Russian had ten reports in News and RSS. There were 40 editions, zero missing translations and no slots left under the ten-story limit. The catalogs each held 143 distinct editions. The regular sitemap listed 572 editions. All 80 entries in the Google News sitemap fell within 48 hours.

Rechecked all 40 bodies, visible and structured KitaAlef Team bylines, citations, dates, hreflang links, feeds and metadata. All 40 WebP files matched the [previously verified original watermarked artwork](KitaAlef-NEWS-2027-01-02.md). All ten reports linked to live learning resources. The health monitor reported 112 healthy news sources at 2027-01-02T12:58:41.121Z and 111 at 2027-01-02T13:36:00.037528+00:00. Investigate the changing feed health in the private source report. The public aggregate does not identify a cause. The primary pages and feed records passed the fresh checks. The ten Israeli trends returned did not match these items.

UCF’s digital panel still returned 404 in all four languages. Its public source and feed match but the production review or source-change conflict is unresolved. Keep it held until the stored review and source fields are reconciled.

### January 3 leads

- Follow the [UH annual review](https://www.hawaii.edu/news/2026/12/28/top-uh-stories-in-2026/) to the [November planting announcement](https://www.hawaii.edu/news/2026/11/09/kapiolani-cc-80-native-trees/). Confirm progress toward 80 trees before claiming completion.
- Compare the [leadership recap](https://www.hawaii.edu/news/2026/12/28/top-leadership-stories-2026/) with the [regents’ tuition decision](https://www.hawaii.edu/news/2026/11/19/bor-approves-tuition-schedule/). The schedule spans four years from fall 2027. Distinguish the two-year undergraduate freeze and Hilo pharmacy’s annual 5% increases.

Both leads need a new development, fresh source and correction checks, rights review and a duplicate check. Neither was published ahead. No worker, spending limit, subscription or rollback setting changed. The full national dashboard still needs signed-in production acceptance and real provider, report and alert delivery evidence. Other open work remains in the shared tracker.
