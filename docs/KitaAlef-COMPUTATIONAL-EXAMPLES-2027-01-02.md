# January 2, 2027 · Computational thinking and lesson search

[PR #857](https://github.com/oraskdev/eshkol/pull/857) · [Live commit](https://github.com/oraskdev/eshkol/commit/2e44c80ab82b21295327bf266738a8583de664e3) · [Evidence and inspection paths](../content/completion/computational-examples-jan02.json) · [Master tracker](../content/completion/master-operations.json)

In the Hebrew grades 9–12 computational thinking group, 30 of 69 lessons now include a worked example. The previous count was 10. We checked the whole group and the previous 20 mathematics revisions against the live site. There are 39 remaining gaps in this subject and band.

## Worked problems

The examples ask pupils to make a decision, trace a calculation and test their reasoning. For instance, a stockroom can finish the day with a surplus after running out earlier. The smallest possible opening stock depends on the largest temporary shortage. The coin problem shows why consistently taking the largest coin can cost an extra coin.

The tasks use the exact published subject, band and language. The [Department for Education computing programme](https://www.gov.uk/government/publications/national-curriculum-in-england-computing-programmes-of-study/national-curriculum-in-england-computing-programmes-of-study) provides context for secondary algorithms, binary representation and computational thinking. We checked the relevant operations against Python’s documentation for [built-in types](https://docs.python.org/3/builtins/stdtypes.html), [counting repeated items](https://docs.python.org/3/library/collections.html) and [data structures](https://docs.python.org/3/tutorial/datastructures.html). The Hebrew problems are original. The examples do not imply certification against an individual grade’s national curriculum.

| Open the example | A4 pages in lesson | Other lesson links |
| --- | ---: | ---: |
| [באיזו מגירה שמור תא 143?](https://kitaalef.com/learn/quotient-buckets#worked-explanation) | 3 | 2 |
| [האם ההצעה עברה ברוב הדרוש?](https://kitaalef.com/learn/integer-thresholds#worked-explanation) | 3 | 2 |
| [לכמה דקות צריך למצוא חדר חלופי?](https://kitaalef.com/learn/overlap-interval#worked-explanation) | 3 | 2 |
| [איזו שורה כוללת את כיסא הגבול?](https://kitaalef.com/learn/half-open-seats#worked-explanation) | 3 | 2 |
| [כיצד משתנה הממוצע כשהחלון זז מקום אחד?](https://kitaalef.com/learn/moving-baseline#worked-explanation) | 3 | 2 |
| [כמה הודעות ישלח חיישן שמדווח רק על שינוי?](https://kitaalef.com/learn/run-changes#worked-explanation) | 3 | 2 |
| [מה המלאי ההתחלתי הקטן ביותר שמונע חוסר?](https://kitaalef.com/learn/prefix-balances#worked-explanation) | 3 | 2 |
| [כמה משבצות יתווספו בשלב הבא?](https://kitaalef.com/learn/finite-differences#worked-explanation) | 3 | 2 |
| [האם ערכת הסיור מכילה את כל סוגי הציוד?](https://kitaalef.com/learn/set-containment#worked-explanation) | 3 | 2 |
| [אילו נורות יישארו דולקות בסוף הבדיקה?](https://kitaalef.com/learn/parity-toggles#worked-explanation) | 3 | 2 |
| [האם שתי נורות החיווי המבוקשות דולקות?](https://kitaalef.com/learn/bit-masks#worked-explanation) | 3 | 2 |
| [מדוע קוד שמספיק לכל התאים אינו מספיק לסימון תקלה?](https://kitaalef.com/learn/binary-capacity#worked-explanation) | 3 | 2 |
| [מה יוצג אחרי שמונה הזזות בכרזה מתחלפת?](https://kitaalef.com/learn/string-rotation#worked-explanation) | 3 | 2 |
| [מתי הסרת רווח משנה את תוצאת בדיקת המראה?](https://kitaalef.com/learn/mirror-strings#worked-explanation) | 3 | 2 |
| [אילו חוגים מופיעים רק באחד משני הלוחות?](https://kitaalef.com/learn/set-symmetric#worked-explanation) | 3 | 2 |
| [מדוע רשימת סוגי החלקים אינה מספיקה להרכבה?](https://kitaalef.com/learn/inventory-multiset#worked-explanation) | 3 | 2 |
| [כמה פעמים מסתתר רצף קצר בתוך רצף ארוך?](https://kitaalef.com/learn/sliding-substrings#worked-explanation) | 3 | 2 |
| [איזו שורה מתקבלת מעמודת הבוקר?](https://kitaalef.com/learn/table-transpose#worked-explanation) | 3 | 2 |
| [איך סופרים משחקים בטבלה סימטרית?](https://kitaalef.com/learn/matrix-triangle#worked-explanation) | 3 | 2 |
| [האם המטבע הגדול ביותר תמיד מקצר את התשלום?](https://kitaalef.com/learn/greedy-coins#worked-explanation) | 3 | 2 |

The checks included alternate calculations for time overlap, balances, binary flags, string rotations, overlapping windows and symmetric tables. The first answer check expected a numeral where the solution correctly spelled out one missing item. We corrected that test and kept the calculation separate from the size of the equipment set. The 20 solutions update existing lessons. No new lesson, worksheet or exercise records were counted.

## Finding a missing example

Super-admins can paste a public lesson link or enter a title or part of a slug in the national dashboard. Matching ignores optional Hebrew and Arabic vowel marks and is case insensitive. Searches run locally against the public lesson inventory. A query narrows the visible missing titles and leaves the group's full coverage and seven-column CSV unchanged. Clearing it restores the list under the existing subject, language and age filters.

In the isolated production build, we verified 955 links in 337 incomplete groups against a separate catalog list. We matched the CSV to 515 groups, checked all three lesson languages and verified that a single result left the group's count at 30 of 69. A lesson that already had an example returned no match. Empty and inconsistent inventories remain unavailable. The report measures catalog coverage and includes no pupil or class data.

Only the isolated super-admin obtained the export. The ordinary admin received 403 on export and 404 on the page. Teachers and guests redirected. The five period selections, invalid export options and English report were checked. All 19 anonymous production checks withheld dashboard and export data with no-store and noindex. Authenticated production review remains open. Private screenshots are excluded.

## Release and discovery

Both branches started at defb94d14d304bc7d2ec550dc8be7dabafe3abae, with [the previous receipts](KitaAlef-UPPER-MATH-2027-01-02.md) ahead of live 783d3a85729f7b03812074ca85ca63e3351fc666. No PR was open, including daily-news55. The regular merge reached both branches. Render dep-dcsgivo473hc73fust6g went live at 2027-01-02T14:43:05.040551Z.

The type check, production build, [installed PWA and public browsing workflow](https://github.com/oraskdev/eshkol/actions/runs/53306071552) and 2,673 tests in 260 files passed. The production build prepared protected originals and first-page previews for 7,041 printables. The first [browser run](https://github.com/oraskdev/eshkol/actions/runs/53305882289) passed. After a test-only correction to the answer check, [the first attempt](https://github.com/oraskdev/eshkol/actions/runs/53306071552/job/165082487943) observed scroll position 583 instead of 553 after mobile sign-in on the unchanged median lesson. The mobile flow passed three consecutive isolated runs and [the failed job passed on rerun](https://github.com/oraskdev/eshkol/actions/runs/53306071552/job/165090939517). The cause of the intermittent shift remains open. The browser assertion and application code stayed unchanged between attempts. The worksheet coverage response hash matched the opening check.

All 20 updated lessons returned direct self-canonical HTML with indexable directives, titles, headings, descriptions, subject, language and age metadata. Exact-title searches linked to each lesson and stayed noindex. All pages linked back to the library. Exactly 20 modification dates changed in the learning sitemap, matching the LearningResource date of 2027-01-02T13:45:26.886Z.

The public examples fit at 320, 390, 430, 768 and 1440 pixels. Keyboard jumps worked and scoped axe checks passed at 320 and 1440. On local and live A4 browser output we extracted the heading, question, three steps and self-check for each page. Those PDF hashes refer to public browser prints. Physical printing, devices and signed production originals require separate checks.

Discovery passed on 67 requested paths. The homepage and catalogs agreed on 2,138 lessons, 7,143 worksheets, 2,260 magazine cards, 400 coloring pages and 60 games. The public progress inventory reported 2,246 accepted guides, 1,183 detailed explanations, 53,539 worked exercises, 330 tools and games, 300 calendar and institution pages, and 12,176 public pages excluding news. The 14 regular sitemap children held 13,391 distinct public URLs.

The scheduled release check verified 13,391 canonical URLs at 15:17:12 UTC on January 2. Bing IndexNow returned HTTP 200 at 15:17:15 UTC for all 20 revised paths. The receipt names each one. No manual submission ran.

The existing daily Search Console workflow last reported nine sitemap submissions at 2027-01-02T14:35:36.030043753Z, before deployment. Today’s 1,200 inspections occurred before this release. The last aggregate at 2027-01-02T03:25:51.729565062Z showed 7,374 of 13,391 indexed. Keep all 3,124 prior paths and the 20 revised URLs on the 3,144-path inspection list. Check each provider verdict and compare clicks, impressions and GA4 outcomes over equivalent properties and periods. These submission and discovery checks cannot establish Google indexing or traffic.

## January 2 news in Jerusalem

The four feeds each showed the same ten reports before and after deployment. All 40 editions were complete. There were no missing translations and no remaining publication slots. Hebrew, Arabic, English and Russian catalogs each listed 143 distinct editions. All 572 reports and translations were present in the regular news sitemap. The rolling Google News sitemap had 80 URLs within 48 hours.

Rechecked every current edition's full body, visible and structured KitaAlef Team byline, source links, language, reciprocal hreflang, RSS, canonical and date metadata. The 40 WebP files matched [the original watermarked artwork](KitaAlef-NEWS-2027-01-02.md). All ten linked lessons were available. Primary pages and RSS records were rechecked. The ten Israeli trends returned at both checks yielded no match for the stories or leads.

The health reading was 111 sources at intake and 112 at 2027-01-02T15:17:39.297397+00:00. Changing health counts require review in the private source report. The UCF panel is still withheld on all four paths with HTTP 404. Its publisher feed and page agree. Resolve the stored review or source-change conflict before reconsideration.

### January 3 research

- The [UH retrospective](https://www.hawaii.edu/news/2026/12/28/top-uh-stories-in-2026/) links to the [November 9 tree planting](https://www.hawaii.edu/news/2026/11/09/kapiolani-cc-80-native-trees/). Verify how many trees have actually been planted before reporting completion of the 80-tree initiative.
- The [leadership review](https://www.hawaii.edu/news/2026/12/28/top-leadership-stories-2026/) links to the [November 19 tuition vote](https://www.hawaii.edu/news/2026/11/19/bor-approves-tuition-schedule/). Check the two-year undergraduate freeze, the four-year schedule from fall 2027 and the Hilo pharmacy exception of 5% annually.

Hold both leads until a timely development is verified. Recheck sources, corrections, licensing and duplicates. Neither lead was scheduled ahead. No workers, subscriptions, spending limits or rollback settings changed. Signed-in production review, provider attribution, private report and alert delivery and the remaining tracker items stay open.
