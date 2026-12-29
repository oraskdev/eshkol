# Reading short English notices in Grades 7–9 · December 29, 2026

[PR 778](https://github.com/oraskdev/eshkol/pull/778) · [Browser workflow](https://github.com/oraskdev/eshkol/actions/runs/52423468531) · [Live receipts](../content/completion/worksheet-54877446-live.json) · [Eligible counts and curriculum review](../content/completion/worksheet-eligible-status.json)

The final public API recheck at 02:18:44 UTC returned the same worksheet inventory and coverage as the first check after deployment. The earlier site ran `aa44fd15`. Production and handoff both pointed to `691373da`, with five evidence files beyond that release. The Grade 6 road safety work in [PR 724](https://github.com/oraskdev/eshkol/pull/724) remained separate. [PR 779](https://github.com/oraskdev/eshkol/pull/779) opened during verification and was left with its owner. Both branches received regular merge `54877446d2b07d5d67c893c64d1eb657b7ecd638`. Render deployment `dep-dcpgpmbbc2fs739qrdu0` went live at 01:42:51 UTC. The public progress response confirmed the same commit.

## What changed for students

A student looking for English reading practice in Grades 7–9 can now [work through a music club notice](https://kitaalef.com/learn/english-notice-evidence), then choose a complete passage and four tasks on each sheet. The previous ten links went to Grades 4–6 lessons. Their lists now omit the older students’ materials. All worksheet URLs remain unchanged.

We checked [British Council LearnEnglish Teens A2 reading](https://learnenglishteens.britishcouncil.org/skills/reading/a2-reading) and the [Council of Europe reading for orientation descriptors](https://rm.coe.int/common-european-framework-of-reference-for-languages-learning-teaching/16809ea0d4) for everyday notices and timetables. The passages, Hebrew tasks and answer keys are original. The grade choice reflects an editorial assessment for learners using short everyday texts. The language proficiency scale does not impose a school grade. The publisher page bytes changed, but the title, description, activity summaries and linked activity paths matched on recheck.

| Worksheet | Independent answer check |
| --- | --- |
| [מותר לצלם בתערוכה? קוראים שלט באנגלית](https://kitaalef.com/worksheets/en-entrance-exhibit) | Respect the blue line and disable the flash. Drawing remains possible in both rooms. |
| [בקבוק אבוד בספרייה – זיהוי לפי תיאור באנגלית](https://kitaalef.com/worksheets/en-lost-bottle) | The square lid removes A. The position of the name separates C from B. Colour alone cannot identify the bottle. |
| [עריכת קטע שמע – סדר פעולות בהוראות באנגלית](https://kitaalef.com/worksheets/en-orders-clip) | Choose the passage, save a full copy, then cut the copy. One further play completes two. |
| [מי מגיע לחזרה? קוראים הודעת תיאטרון באנגלית](https://kitaalef.com/worksheets/en-people-actors) | Actors arrive at five and join the crew on stage at six. Families arrive at seven. |
| [מהאולם לרציף – הוראות דרך באנגלית בתחנה](https://kitaalef.com/worksheets/en-place-station) | Turning back puts the stand on the left. The exit stays opposite it. |
| [איזו מחברת מתאימה? השוואת מוצרים באנגלית](https://kitaalef.com/worksheets/en-contrast-notebooks) | Both have 80 pages. Eight pounds less six leaves two. Neither notebook meets both physical requirements. |
| [בחירת סיור במוזיאון לפי שני תנאים באנגלית](https://kitaalef.com/worksheets/en-choice-museum) | Red meets both requirements. Green qualifies only when exactly sixty minutes is allowed. Gold lacks a stop. |
| [הזמנת הדפסה באנגלית – מה חסר בהודעה?](https://kitaalef.com/worksheets/en-missing-poster) | The topic is open. Only the club name has a fixed position. A width does not establish a height. |
| [הרכבת מתעכבת – קוראים עדכון נסיעה באנגלית](https://kitaalef.com/worksheets/en-time-train) | Departure at 10:35 plus 20 minutes gives 10:55. The five remaining minutes fall two short. The earliest connection is 11:02. |
| [עקבות ליד המים – תצפית והשערה באנגלית](https://kitaalef.com/worksheets/en-evidence-wildlife) | Two tracks do not establish an animal species or a reason for visiting. Rain came first but causation remains uncertain. |

All 40 tasks have answers and explanations. The [regression tests](../tests/english-notice-evidence.test.ts) cover age boundaries, stage alignment, sources and key reasoning. In the lesson example, writing on Thursday is before Friday and singers may arrive at half past four.

## Coverage

The [production API](https://kitaalef.com/api/learning/worksheet-coverage) and [worksheet sitemap](https://kitaalef.com/sitemaps/worksheets.xml) agree on 7,081 standalone URLs. The existing age-matched-source-v1 rule now includes קריאה באנגלית in Grades 7, 8 and 9 because the worksheets have a matching lesson. Only those three pairs moved from assessment. All earlier pairs remain eligible. The 2,147 other combinations in curriculumReviewByBand remain outside the target.

| Production check | Result |
| --- | ---: |
| Eligible grade and subject pairs with at least ten distinct URLs across all levels | 624 / 624 |
| Eligible difficulty cells with at least ten distinct URLs | 2,496 / 2,496 |
| Cells at exactly ten | 1,064 |
| Unions at exactly ten | 119 |
| Missing placements | 0 |

There are 7,069 distinct URLs in eligible groups and 7,028 when generic preschool labels are excluded. Restricting the count to 6,528 eligible static printables still passes. A separate check required a matching grade on each worksheet’s linked lesson and counted only distinct normalized level prompts with complete solutions. All 2,496 cells passed this check, closing the twelve prior shortfalls. Across the larger library, 34 links still need age review, down from 44. Of these, 27 have disjoint ages and seven have partial overlap. Start with upper-secondary English. Item-level editorial review remains open.

## Verification

- Checked 45 live filtered views in English, English reading and English reading comprehension across Grades 7–9. All ten revised worksheets appeared in each applicable result with the correct stage. The all-level URL sets equalled the unions of the four levels. Filter pages stayed noindex with the main catalog canonical. Checked all 119 unions at the threshold and 273 distinct live lesson sources.
- All 21 affected pages had live canonical metadata and December 29 sitemap dates. The site discovery check covered all 15 child maps. Homepage counts agreed with 2,119 lessons, 7,081 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games.
- TypeScript, the production build, all 2,150 tests and the GitHub desktop, mobile and installed-app workflow passed. After a focused run reset the local test schema during the first run, the complete suite ran alone with Node AsyncLocalStorage loaded.
- All 6,579 locally built worksheet previews and 13,158 PDF footers decoded to the correct URLs. Each revised production preview matched the watermarked first page from the build. The two lesson previews differed slightly in rendering. Both measured 839 by 1,186 px and decoded to the lesson URL. Their mean absolute channel difference was 0.54 out of 255. Live anonymous attempts to request downloads and files returned 401.
- Signed downloads of the ten originals and lesson used separate accounts in the isolated production build. Guests received 401, a different account received 403 and the owner received 200 with no-store and noindex. Both pages of each PDF carried the correct QR code. No authenticated production test account was available. Physical printing and signed production downloads remain unverified.
- Checked the changed pages at 320, 390, 430, 768 and 1,440 px. Automated main-content checks at both extremes recorded no violations. The sample exhibit worksheet also passed preview recovery, keyboard focus return, the guest sign-in gate and installed-app navigation.

## Search receipts

- 2026-12-29T02:17:13 UTC · KitaAlef verified release canonicals 54877446d2b07d5d67c893c64d1eb657b7ecd638 13130
- 2026-12-29T02:17:15 UTC · IndexNow submitted {"urls":11,"known":13142}
- 2026-12-28T11:25:27 UTC · Search Console sitemap resubmit submitted 9 sitemap(s)
- 2026-12-29T01:34:29 UTC · SEO coverage done 150 inspected 66 IndexNow 7224/13129 indexed

The existing IndexNow worker tracks new canonical URLs and dated lesson edits. At 02:17 UTC, IndexNow returned HTTP 200 for ten named lesson revisions. The eleventh submission was not individually named. The Search Console aggregate above predates deployment. It does not establish individual submission of the ten revised worksheet URLs. No authenticated Bing report or individual Google inspection verdict was available for the changed pages. Keep 2,414 active paths and 276 additional unresolved URLs for the current quota-limited checks. Submission and sitemap membership do not confirm indexing or traffic.
