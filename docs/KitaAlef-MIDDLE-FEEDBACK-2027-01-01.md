# English practice for grades 7–9 · January 1, 2027

[PR #844](https://github.com/oraskdev/eshkol/pull/844) · [Release](https://github.com/oraskdev/eshkol/commit/52e3e9199c0814faea919b4bac17970683f335b3) · [Browser and PWA workflow](https://github.com/oraskdev/eshkol/actions/runs/53154454814) · [Dated checks and follow-up URLs](../content/completion/middle-feedback-jan01.json)

All 40 English lessons in the published grades 7–9 band now offer a question with feedback. In one lesson students read a notice moving drama club for a single Tuesday. They must work out where the club meets the following week. A student who picks the temporary room gets a hint to look for the time limit, then can try again and check the reasoning.

The band has 32 lessons with Hebrew explanations, seven with Russian and one with Arabic. The 14 updated lessons form seven pairs. Each pair links both ways between related questions. Six replace an earlier exercise with a three-step worked example and a fresh question. Eight build on existing examples. These are improvements to existing pages. No extra URLs, explanations or exercises were counted.

| Practice | Answer | British Council references |
|---|---|---|
| [Forming questions in the past](https://kitaalef.com/learn/past-english#worked-explanation) | Did Dan take a video? | [Past simple](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/past-simple) · [Questions and negatives](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/questions-negatives) |
| [Hearing the extra syllable in -ed](https://kitaalef.com/learn/en-ed-endings#worked-explanation) | needed | [Past simple – regular verbs](https://learnenglishteens.britishcouncil.org/grammar/a1-a2-grammar/past-simple-regular-verbs) |
| [Imagining an unreal condition](https://kitaalef.com/learn/english-first-second-conditional#worked-explanation) | had | [Conditionals: zero, first and second](https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/conditionals-zero-first-second) |
| [Explaining a prior plan](https://kitaalef.com/learn/en-will-or-going-to#worked-explanation) | We are going to make a sign. | [Future forms: 'will', 'be going to' and present continuous](https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/future-forms-will-be-going-present-continuous) |
| [Placing pronouns in phrasal verbs](https://kitaalef.com/learn/english-phrasal-verb-particle#worked-explanation) | Please pick it up. | [Phrasal verbs](https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/phrasal-verbs) |
| [Distinguishing a contraction from a possessive](https://kitaalef.com/learn/en-its-or-it-is#worked-explanation) | It’s just finished its lunch. | [Possessives: adjectives](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/possessives-adjectives) · [Short forms](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/short-forms) |
| [Asking about the object](https://kitaalef.com/learn/english-subject-object-questions#worked-explanation) | Who did Rami thank? | [Questions and negatives](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/questions-negatives) |
| [Matching a question tag to the verb](https://kitaalef.com/learn/en-question-tags-auxiliary#worked-explanation) | didn’t she? | [Past simple](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/past-simple) · [Question tags](https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/question-tags) |
| [Describing an interrupted action](https://kitaalef.com/learn/english-past-continuous-interrupted#worked-explanation) | Maya was drawing when the phone rang. | [Past continuous and past simple](https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/past-continuous-past-simple) |
| [Measuring elapsed time](https://kitaalef.com/learn/en-for-or-since-duration#worked-explanation) | for | [Present perfect](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/present-perfect) |
| [Ordering adjectives](https://kitaalef.com/learn/en-adjective-order#worked-explanation) | a large blue wooden chair | [Adjective order](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/adjective-order) |
| [Identifying a person in a relative clause](https://kitaalef.com/learn/en-relative-who-which-that#worked-explanation) | who | [Relative clauses: defining relative clauses](https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/relative-clauses-defining-relative-clauses) · [Relative pronouns and relative clauses](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/relative-pronouns-relative-clauses) |
| [Reading a temporary room change](https://kitaalef.com/learn/en-scanning-details#worked-explanation) | Room 21 | Original club notice in this lesson |
| [Closing a formal email](https://kitaalef.com/learn/en-email-sign-off#worked-explanation) | Best regards, | [Unit 4: Starting and finishing emails](https://learnenglish.britishcouncil.org/free-resources/business/english-emails/unit-4-starting-finishing-emails) |

## Measured coverage

| Published band | Distinct lessons | Worked examples before → after | Interactive feedback before → after |
|---|---:|---:|---:|
| Grades 7–9 | 40 | 40 → 40 | 26 → 40 |
| All English lessons | 109 | 81 → 81 | 44 → 58 |

The private national report now places groups with outstanding work first. A separate disclosure lists age and language groups with feedback throughout. Of 109 English URLs checked directly, 28 need a worked example and a further 23 need a question with feedback. The isolated dashboard used 98 static lessons and ten public editorial records from the repository. It counted 108, with 81 examples and 58 interactive checks. One additional live lesson was outside the fixture.

## Release checks

- At opening, GitHub had no open PRs. Both branches contained the previous release 9f8a0f51 and the evidence updates through 06146015. We rechecked the ten previous updates. Both branches received the regular merge. Render deployed it as `dep-dcrs60u1egvs73bqef5g` at 2027-01-01T15:29:50.659482Z. The public progress response confirmed the commit. The independent worksheet coverage response kept the same digest.
- Type checking, 2,578 tests across 252 files, the production build including 7,041 protected printables, and the browser workflow passed. Local and live keyboard checks covered hints, retries, answers and paired links. The other 26 lessons in this band also passed live keyboard and language checks. All 40 worked examples fit at 320, 390, 430, 768 and 1440 pixels. Scoped axe checks found no violations at 320 and 1440. In A4 output the controls stayed hidden and opening the solution added the answer panel. For three questions the layout text extractor put the question mark first. A second PDF reader and visual checks confirmed that all three render with the question mark at the end.
- In isolated tests the super-admin could view the report and use the exports. Guest, teacher and ordinary administrator could not. All 17 anonymous production checks withheld data and returned no-store and noindex. Production logged completed report and alert checks. Signed-in production checks and actual report delivery remain outstanding.
- The fourteen lessons returned direct indexable HTML with self-canonicals, titles, descriptions, headings and catalog links. Title searches found each lesson and search filters stayed noindex. Structured dates and learning sitemap lastmod matched 2027-01-01T14:48:15.762Z. All fourteen standard maps and the recent news map passed. Only the learning map changed. The 398 URLs without optional lastmod remain undated. After a timeout the existing crawler resumed and verified all 13,351 public canonicals on this commit at 2027-01-01T16:08:47.418183754Z. The sitemap checks excluded held and restricted routes.
- Homepage and catalogs agreed on 2,138 lessons, 7,143 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. Production acceptance counts include 2,246 guides, 2,138 lessons, 1,094 explanations, 53,539 exercises, 330 tools and games, 300 calendar and institution pages and 12,176 non-news public pages.

## January 1 news and January 2 leads

The Jerusalem day already had ten stories in [Hebrew](https://kitaalef.com/news), [English](https://kitaalef.com/en/news), [Arabic](https://kitaalef.com/ar/news) and [Russian](https://kitaalef.com/ru/news). Each language had zero missing editions at opening and after release. PR #544 for daily-news55 was merged. We published no additional stories.

Each catalog had 133 stories. All 40 daily editions passed checks for body text, visible and structured KitaAlef Team bylines, source links, dates, metadata, reciprocal language links, RSS, both news maps and image hashes. All 80 recent entries fell within 48 hours and appeared among 532 regular news URLs. The 72 held URLs remained absent and returned 404. Winnipeg remained on hold despite a successful local source check. Production reported robots HTTP 403 and the daily cap was full. The Israeli education job also reported AggregateError on three cycles. Recheck before the next publication.

The public progress endpoint reported 114 healthy sources at opening and 113 at the closing check. The separate lead scan read 56 of 57 feeds. ORT returned HTTP 473. None of the 45 candidates matched the 7 trend phrases. Four January 2 leads matched their source, headline and feed time. Recheck freshness, corrections, independent support, rights and privacy before publication. Keep these outside published totals.

- [UCF](https://www.ucf.edu/news/tomorrows-world-today-ucf-showcases-the-future-of-ai-healthy-aging-at-ces-2027/) — UCF plans an interactive digital twin demonstration. Ask students to separate a planned exhibition from measured outcomes. Recheck the event schedule.
- [Rochester](https://www.rochester.edu/newscenter/advancing-our-mission-through-academic-excellence/) — Rochester describes its admissions review. Contrast a published review process with personal predictions. Verify the correct applicant category on the admissions page.
- [Hawaii](https://www.hawaii.edu/news/2026/12/28/uh-images-of-the-week-2026/) — Hawaii photo submissions can anchor a classroom lesson on original work, attribution and consent. Never reproduce submitted photos. Recheck the missing companion source.
- [Clemson](https://news.clemson.edu/a-giant-both-in-and-of-clemson-history-dr-jerome-vincent-jerry-reel/) — Compare a campus historian’s role in a course with the institutional record. Separate first-person memories from independently dated facts.

## Search follow-up

- At 2027-01-01T14:08:46.107293996Z the existing Search Console job reported “Search Console sitemap resubmit submitted 9 sitemap(s)”. The submission predates this merge. The existing job checks at most hourly and waits 24 hours between submissions. The last available inspection at 2027-01-01T02:54:22.116658394Z reported 7,320 indexed out of 13,334 tracked. The January 1 workflow had used its 1,200 inspections. That snapshot predates this release.
- IndexNow returned HTTP 200 for all fourteen changed paths at 2027-01-01T15:42:06.427165949Z. Keep 2,996 public URLs on the inspection follow-up list. Submission and sitemap eligibility cannot confirm individual indexing, rankings or traffic. Bing Webmaster reporting remains unverified. GA4 reported API disabled at 2027-01-01T15:32:05.213918645Z.
- Follow up through the existing quota-limited jobs. Prioritize changed URLs and high-impression pages with low clicks. Continue the open dashboard, provider, delivery, accessibility and editorial checks in the [master tracker](../content/completion/master-operations.json).
