# English lesson practice and print review · January 2, 2027

**All 109 public English lessons now have a worked example, a separate question, a retry hint and an answer explanation.** The [release evidence](../content/completion/english-coverage-jan02.json) includes both inventories, checked URLs, audience and language assignments, PDF results, search receipts and the full inspection backlog.

## What changed

| Public catalog measure | Before | After |
| --- | ---: | ---: |
| English lesson URLs | 109 | 109 |
| English lessons with worked examples | 87 | 109 |
| English lessons with interactive feedback | 82 | 109 |
| Detailed explanations across subjects | 1,100 | 1,122 |

[PR #852](https://github.com/oraskdev/eshkol/pull/852) revised 27 existing lessons. Five already had examples. The remaining 22 gained a worked example for the first time. The changes cover 19 Hebrew, seven Russian and one Arabic explanation. The census includes the reviewed English subject for [grade 1 colours](https://kitaalef.com/learn/colors-in-context-grade-1), which differs from the original snapshot. Nineteen related-practice links stay within the same audience and language.

- [Adult-led movement](https://kitaalef.com/learn/play-english-23#worked-explanation) lets a child respond with a gesture. The adult reads and chooses the next prompt.
- [Arabic letter matching](https://kitaalef.com/learn/ar-en-capital-small-letters#worked-explanation) pairs the uppercase and lowercase initial of a familiar word.
- [Russian reading practice](https://kitaalef.com/learn/ru-eng-summary-own-words#worked-explanation) asks the reader to distinguish a short loan from a permanent gift. The module exercise uses a fictional class schedule and makes no new claim about exam requirements.
- [English tenses](https://kitaalef.com/learn/english-present-simple-vs-continuous#worked-explanation) contrasts a routine with an action in progress. Checks included the British Council on [present continuous](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/present-continuous) and [comparatives](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/comparative-superlative-adjectives), plus Cambridge on [swim](https://dictionary.cambridge.org/dictionary/english/swim), [bus](https://dictionary.cambridge.org/dictionary/english/bus) and [there is and there are](https://dictionary.cambridge.org/grammar/british-grammar/there-is-there-s-and-there-are). The passages and questions are original.

[PR #853](https://github.com/oraskdev/eshkol/pull/853) fixed an omission found in A4 review. Hiding the entire interaction had removed both choices from paper. Each now prints alongside an empty box. Feedback and selection stay hidden in print. The first browser regression detected a keyboard focus outline. The corrected print rule passed with the screen focus indicator preserved.

## Verification

- Both branches began at `3ba70c88` with the worksheet release `e2207c2a` live and its evidence already merged. No open PR, including daily-news55, was pending. Regular merges reached Render as `c4121b81` at 05:34 UTC and `e17f587e` at 06:29 UTC. No new worker, billing change or worksheet edit.
- Type checking and the production builds passed. The lesson release passed 2,662 tests across 256 files. Each build prepared 7,041 protected originals and first-page previews. The [lesson workflow](https://github.com/oraskdev/eshkol/actions/runs/53251209254) and [final print workflow](https://github.com/oraskdev/eshkol/actions/runs/53256931393) passed desktop, mobile and installed-PWA journeys. Initial local discovery hit an empty magazine. Seeding the isolated database from the repository guide catalog resolved that check.
- The 27 revised pages passed keyboard retry and reveal, language, layout and target-size checks at 320, 390, 430, 768 and 1440 px. Scoped axe checks at both extremes found no violations. The local and public builds each produced 218 A4 PDFs across 109 lessons. Each pair showed both choices and added the solution when opened. Six pages needed right-to-left punctuation handling in text extraction. The check compared individual lines and solution visibility, since a word can recur in the prompt.
- In an isolated production build the national inventory provided one review link for each of 22 complete age and explanation-language groups. Its CSV contained six aggregate columns. Only the super-admin received the report and CSV. Guest, teacher and classroom admin checks denied access. Five date ranges loaded. All 18 live anonymous checks redirected to sign-in with no-store and noindex. Privileged production sessions, physical devices, report delivery and alert outcomes remain unverified.

## Public discovery and search providers

The final browser check covered 155 paths, 14 regular sitemaps and the rolling news sitemap. The 27 changed lessons returned self-canonical, indexable HTML with matching structured modification dates and sitemap lastmod at 04:56:15.013 UTC. Search filters linked back to the lessons and stayed noindex. The print-only stylesheet retained the underlying lesson dates.

Homepage links matched 2,138 lessons, 7,143 worksheets, 2,260 magazine guides, 400 colouring pages and 60 games. The [acceptance endpoint](https://kitaalef.com/api/editorial/progress) counted 2,246 accepted guides, 53,539 worked exercises, 330 tools and games, 300 calendar and institution pages, and 12,176 public pages excluding news. The 113 healthy news sources are a point-in-time measure. The worksheet response digest matched the [prior worksheet evidence](KitaAlef-WORKSHEET-SPEED-2027-01-02.md). Its 2,520 eligible difficulty cells and 630 all-level unions remain with the worksheet track. The 2,141 review-only pairs remain excluded.

The January 1 Google job reported nine sitemap submissions at 14:08 UTC. On January 2 all 1,200 inspections were used before the lesson release. The latest aggregate was 7,374 indexed out of 13,391. At 06:09 UTC the release crawler verified 13,391 canonicals on `c4121b81`. IndexNow returned HTTP 200 for a batch of 27 lesson revisions. Its receipt lists only the first 20 paths. Seven have no named receipt. At 07:03 UTC the crawler verified all 13,391 canonical URLs again on `e17f587e`. IndexNow logged zero new submissions for the print styling change. No individual Google or Bing indexing or traffic attribution is confirmed. Keep 3,079 URLs in the existing inspection workflow, including the previous 3,063 and 16 additional paths. Prioritize revisions and high-impression pages with few clicks. GA4 reported api-disabled.

## News and next work

January 2 in Jerusalem remained at ten distinct reports per language, 40 editions and zero shortfall. There were no missing translations. No additional story was published. The four archives each contained 143 reports. The ten original pages matched their stored versions and feed entries. The four RSS feeds, reciprocal language links, visible and structured KitaAlef Team bylines, bodies, metadata, publication dates and 40 marked image hashes passed. The regular news map had 572 entries and all 80 rolling entries fell within 48 hours. The final nine usable Israel trend phrases matched none of the reviewed headlines.

Keep the [UCF story](https://www.ucf.edu/news/tomorrows-world-today-ucf-showcases-the-future-of-ai-healthy-aging-at-ces-2027/) under review. The public source and feed agree, but the production record conflict remains unresolved. All four public paths returned 404. Compare the stored source, status and timestamp before reconsidering it. Preserve the [other source and correction holds](KitaAlef-NEWS-2027-01-02.md).

Two January 3 leads remain outside publication. Recheck timeliness, duplication, corrections, translations and daily capacity first.

- The [December recap](https://www.hawaii.edu/news/2026/12/28/top-uh-stories-in-2026/) links to [the November 9 planting](https://www.hawaii.edu/news/2026/11/09/kapiolani-cc-80-native-trees/). The ceremony launched an 80-tree initiative. Check how many trees have since been planted before reporting progress.
- The [leadership recap](https://www.hawaii.edu/news/2026/12/28/top-leadership-stories-2026/) links to [the November 19 tuition decision](https://www.hawaii.edu/news/2026/11/19/bor-approves-tuition-schedule/). Distinguish the four-year schedule starting in fall 2027 from the two-year freeze and the Hilo pharmacy exception.

Continue curriculum and exercise-quality review, provider verification, authorized dashboard acceptance and delivery checks under the [master tracker](../content/completion/master-operations.json). The English inventory check measures available material. Learning outcomes and complete acceptance of requirements 1–26 remain open.
