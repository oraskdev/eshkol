# English practice for grades 4–6 · January 1, 2027

[PR #843](https://github.com/oraskdev/eshkol/pull/843) · [Release](https://github.com/oraskdev/eshkol/commit/9f8a0f51c115528d4f6ec03f52e9ffd7b3005fe2) · [Browser and PWA workflow](https://github.com/oraskdev/eshkol/actions/runs/53141450262) · [Dated checks and follow-up URLs](../content/completion/elementary-english-jan01.json)

Ten existing English lessons now show a three-step example in Hebrew. Learners can apply the idea in a different situation, try again with a hint, read the reasoning and continue to a related lesson in the same age band. For example, a student who can count boats must decide whether the verb agrees with the boats or the one bird between them.

| Practice | Answer | British Council references |
|---|---|---|
| [Choosing a or an before an adjective](https://kitaalef.com/learn/english-a-an#worked-explanation) | an | [The indefinite article: 'a' and 'an'](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/indefinite-article) |
| [Some and any in a supply list](https://kitaalef.com/learn/some-any-context#worked-explanation) | any | [Nouns: countable and uncountable](https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/nouns-countable-uncountable) |
| [Pointing to nearby tickets](https://kitaalef.com/learn/english-demonstratives#worked-explanation) | These | [Demonstratives](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/demonstratives) · [This, that, these, those](https://learnenglishkids.britishcouncil.org/grammar-vocabulary/grammar-practice/this-that-these-those) |
| [One bird among several boats](https://kitaalef.com/learn/there-is-are#worked-explanation) | is | [Using 'there is' and 'there are'](https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/using-there-there-are) |
| [Describing the location of a key](https://kitaalef.com/learn/english-prepositions-place#worked-explanation) | in | [Prepositions of place](https://learnenglishkids.britishcouncil.org/grammar-vocabulary/grammar-practice/prepositions-place) |
| [Giving card game instructions](https://kitaalef.com/learn/imperative-recipe#worked-explanation) | Shuffle | [Imperatives](https://learnenglishkids.britishcouncil.org/grammar-vocabulary/grammar-practice/imperatives) |
| [Ordering events in the past](https://kitaalef.com/learn/irregular-past-timeline#worked-explanation) | gave | [Past simple](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/past-simple) · [Irregular verbs](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/irregular-verbs) |
| [Reporting a rehearsal in progress](https://kitaalef.com/learn/present-progressive-now#worked-explanation) | is | [Present continuous](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/present-continuous) |
| [Replacing a possessive and a noun](https://kitaalef.com/learn/possessive-pronouns#worked-explanation) | mine | [Possessives: pronouns](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/possessives-pronouns) |
| [Asking who owns a bicycle](https://kitaalef.com/learn/whose-vs-who#worked-explanation) | Whose | [Possessives: questions](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/possessives-questions) |

## Measured coverage

| Published band | Distinct lessons | Worked examples before → after | Interactive feedback before → after |
|---|---:|---:|---:|
| Grades 4–6 | 42 | 26 → 36 | 8 → 18 |
| All English lessons | 109 | 71 → 81 | 34 → 44 |

The national report separates the 28 lessons that need examples from the 37 with examples that still need interactive feedback. Within grades 4–6 the six missing examples span Hebrew, Arabic and Russian. The report groups links by task and retains the unavailable state for an empty inventory. We verified the public figures directly on all 109 URLs. The isolated dashboard used 98 static lessons plus ten public editorial records from the repository. It counted 108, with 81 examples and 44 interactive checks.

## Release checks

- At opening, GitHub had no open PRs. Both branches contained the previous release def2d6ed and the evidence update 6d639729. We rechecked all eight previous paths. The regular merge reached both branches. Render deployed it as `dep-dcrqfqbncjis73c0bau0` at 2027-01-01T13:34:15.053149Z. The public progress response confirmed the commit. The independent worksheet coverage response kept the same digest.
- Type checking, 2,544 tests across 252 files, the production build including 7,041 protected printables, and the browser workflow passed. Local and live keyboard checks covered hints, retries, answers and paired links. All ten pages fit at 320, 390, 430, 768 and 1440 pixels. Scoped axe checks found no violations at 320 and 1440. In A4 output the controls stayed hidden and opening the solution added the answer panel.
- In isolated tests the super-admin could view the report and use the exports. Guest, teacher and ordinary administrator could not. All 17 anonymous production checks withheld data and returned no-store and noindex. Signed-in production checks and actual report delivery remain outstanding.
- The ten lessons returned direct indexable HTML with self-canonicals, titles, descriptions, headings and catalog links. Title searches found each lesson and search filters stayed noindex. A newer edit now takes precedence over the December 24 text review. Structured dates and learning sitemap lastmod matched 2027-01-01T12:54:13.122Z. All fourteen standard maps and the recent news map passed. Only the learning map changed. The receipts list 398 other URLs without a lastmod. Leave their dates blank until a reliable revision date is available. The 13,351 distinct public canonicals exclude the held and restricted routes checked.
- Homepage and catalogs agreed on 2,138 lessons, 7,143 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. Production acceptance counts include 2,246 guides, 2,138 lessons, 1,094 explanations, 53,539 exercises, 330 tools and games, 300 calendar and institution pages and 12,176 non-news public pages. The ten explanations improved existing pages. No new URLs or extra exercises were counted.

## January 1 news and January 2 leads

The Jerusalem day already had ten stories in [Hebrew](https://kitaalef.com/news), [English](https://kitaalef.com/en/news), [Arabic](https://kitaalef.com/ar/news) and [Russian](https://kitaalef.com/ru/news). Each language had zero missing editions at opening and after release. PR #544 for daily-news55 was merged. We published no additional stories.

Each catalog had 133 stories. All 40 daily editions passed checks for body text, visible and structured KitaAlef Team bylines, source links, dates, metadata, reciprocal language links, RSS, both news maps and image hashes. All 80 recent entries fell within 48 hours and appeared among 532 regular news URLs. The 72 held URLs remained absent and returned 404. Winnipeg remained on hold despite a successful local source check. Production reported robots HTTP 403 and the daily cap was full.

The scan read 56 of 57 feeds. ORT returned HTTP 473. None of the 44 candidates matched the ten trend phrases. Four January 2 leads matched their source, headline and feed time. Recheck freshness, corrections, independent support, rights and privacy before publication. Keep these outside published totals.

- [UCF](https://www.ucf.edu/news/tomorrows-world-today-ucf-showcases-the-future-of-ai-healthy-aging-at-ces-2027/) — UCF plans an interactive digital twin demonstration. Ask students to separate a planned exhibition from measured outcomes. Recheck the event schedule.
- [Rochester](https://www.rochester.edu/newscenter/advancing-our-mission-through-academic-excellence/) — Rochester describes its admissions review. Contrast a published review process with personal predictions. Verify the correct applicant category on the admissions page.
- [Hawaii](https://www.hawaii.edu/news/2026/12/28/uh-images-of-the-week-2026/) — Hawaii photo submissions can anchor a classroom lesson on original work, attribution and consent. Never reproduce submitted photos. Recheck the missing companion source.
- [Clemson](https://news.clemson.edu/a-giant-both-in-and-of-clemson-history-dr-jerome-vincent-jerry-reel/) — Compare a campus historian’s role in a course with the institutional record. Separate first-person memories from independently dated facts.

## Search follow-up

- At 2027-01-01T14:08:46.107293996Z the existing Search Console job reported “Search Console sitemap resubmit submitted 9 sitemap(s)”. The last available inspection at 2027-01-01T02:54:22.116658394Z reported 7,320 indexed out of 13,334 tracked. The January 1 workflow had used its 1,200 inspections. That snapshot predates this release.
- IndexNow returned HTTP 200 for all ten changed paths at 2027-01-01T14:08:44.88323516Z. Carry 2,990 public URLs forward for inspection through the existing job. Submission and sitemap eligibility cannot confirm individual indexing, rankings or traffic. Bing Webmaster reporting remains unverified. GA4 reported API disabled at 2027-01-01T13:36:29.391424188Z.
- Follow up through the existing quota-limited jobs. Prioritize changed URLs and high-impression pages with low clicks. Continue the open dashboard, provider, delivery, accessibility and editorial checks in the [master tracker](../content/completion/master-operations.json).
