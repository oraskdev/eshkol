# English grammar practice for grades 4–6

January 1, 2027 · Asia/Jerusalem · [PR #835](https://github.com/oraskdev/eshkol/pull/835) · [Browser workflow](https://github.com/oraskdev/eshkol/actions/runs/53058484023) · [Dated checks](../content/completion/grammar-jan01.json)

## Release

The Render branch and handoff began at f7ef23bc. PR #834 had merged but its deployment ran out of build minutes. The first live check still showed 60cf3eaf, with 139 outstanding paths. The earlier daily-news55 work merged in #544. The conflicting road safety PR #724 remains separate. The run preserved worker and provider limits, automatic deployment settings, the queue, rollback and worksheet ownership.

The regular merge 7456c15b02488a6e265f7ff1995c401a5ffeb51a reached both branches. Render deployment dep-dcrevajrjlhs73fc82o0 went live. All eight changed pages passed the public HTML and revision checks.

## Eight existing lesson URLs

The lessons help a Hebrew-speaking reader choose an English form in context. Each contains a worked example, three steps, an independent question and a hint for a specific mistake. A learner can retry with the keyboard and reveal the answer independently. Each pair links both ways. Selections stay in local component state. The changes create no new URLs. No button, retry or generated question counts as a new exercise.

| Lesson | Answer | Reason and teaching reference |
| --- | --- | --- |
| [I can swim, I can't whistle: מדברים על יכולת עם can](https://kitaalef.com/learn/en-can-for-ability) | Amir can dive. | Use the base form after a modal. [Source](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/can-could) |
| [Can I או Can you? מבקשים רשות ומבקשים עזרה באנגלית](https://kitaalef.com/learn/en-can-i-can-you-requests) | Can you hold the map? | The listener is asked to hold the map. [Source](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/requests-offers-invitations) |
| [she watches, he carries: איך מאייתים את ה־s של he ו־she בהווה פשוט](https://kitaalef.com/learn/en-verb-es-spelling) | studies | A consonant precedes the final y in study. [Source](https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/present-simple) |
| [coming, sitting, playing: כללי האיות של הסיומת ing באנגלית](https://kitaalef.com/learn/en-ing-form-spelling) | swimming | Double the final consonant after a short stressed vowel in this one-syllable verb. [Source](https://learnenglishteens.britishcouncil.org/grammar/a1-a2-grammar/present-continuous) |
| [I usually walk, she is always late: איפה שמים מילות תדירות באנגלית](https://kitaalef.com/learn/en-frequency-words) | The gates are often open. | The neutral position follows the verb be. [Source](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/how-often) |
| [she או her, they או them? כינויי גוף לפני הפועל ואחריו](https://kitaalef.com/learn/en-object-pronouns) | us | The coach calls two people including the speaker. [Source](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/personal-pronouns) |
| [some או any? בוחרים לפי סוג המשפט](https://kitaalef.com/learn/en-some-or-any) | any | The negative statement rules out any quantity. [Source](https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/nouns-countable-uncountable) |
| [in Haifa, on the second floor, at the bus stop: מילות יחס של מקום בכתובת](https://kitaalef.com/learn/en-at-in-on-places-addresses) | on | Use on for a numbered floor. [Source](https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/prepositions-place) |

The frequency item asks for the usual neutral position. A different order can express emphasis. The quantity item specifies complete absence. These details keep the alternatives meaningful. We checked the spelling examples independently with Hunspell en_US, including rejection of both misspellings. Cambridge and Merriam-Webster requests returned 403. The linked British Council pages were accessible.

The compiled production build, TypeScript, 2,430 tests in 248 files and GitHub's browser workflow passed. The build warned about the existing number of custom routes. Each lesson appeared in filtered catalog results marked noindex. The canonical pages linked back to the catalog. The isolated build used 2026-12-31T23:54:46.568Z for both structured data and sitemap revision dates.

Keyboard checks used Enter on the wrong choice, Space on the correct choice and Enter to open the solution. We checked layout and targets at 320, 390, 430, 768 and 1440 px. Automated accessibility checks covered the worked sections at 320 and 1440 px. We reviewed example screenshots and compared 16 Chromium PDFs. Opening the explanation added the expected answer in every case. We repeated the interaction and PDF tests on the public release. Chromium needed a certificate override in this environment. Independent Python and curl checks used certificate verification. Physical printing and physical phones remain unverified.

## Content depth

The [English inventory](../content/completion/english-reading-dec31-pending.json) contains 109 lessons. Before deployment, 21 had dedicated explanations and 88 lacked them. The new registry matches the previous 21 plus 16 from #831 and #832 and eight here. That leaves 64 gaps in the combined English inventory, including 16 in grades 4–6. This comparison includes eleven editorial lessons outside the static catalog. It does not certify every lesson independently.

At 2027-01-01T00:32:31.040Z the live progress report counted 2,246 guides, 2,135 lessons, 1,058 detailed explanations, 53,539 worked exercises, 330 tools and games, 300 calendar and institution pages, 7,129 worksheets and 12,159 public pages excluding news. The difference between lesson and explanation counts is 1,077.

## News and correction checks

On January 1 at 01:49 Jerusalem time all four RSS feeds had zero editions for that date. No incomplete translations were visible. The [ten reports in #834](KitaAlef-NEWS-2027-01-01.md) already supply 40 complete editions. We retained the ten-story cap. The publisher ran against an isolated database with external IndexNow disabled and produced ten stories, ten correction records, five reviewed source pairs and ten RSS entries in each language. Fresh article and feed checks matched all ten reports.

The December 31 recheck covered 40 articles and 40 image variants. It verified visible and structured KitaAlef Team credit, titles, metadata, body text, publication and modification dates, reciprocal language links, canonical HTML and publisher citations. Each catalog showed 123 stories. The news sitemap contained 492 URLs and the 48-hour Google News sitemap contained 80. Four earlier Hawaiʻi articles still require correction review because the publisher's robots endpoint returned HTTP 503. The remaining six matched.

At 2027-01-01T00:31:28.253761+00:00 the January 1 public count was 9 of 10 reports, with 9 of 10 editions each in Hebrew, English, Arabic and Russian. The shortfall was 1 reports and 4 editions. The regular and rolling news sitemaps contained 528 and 116 URLs respectively. Each catalog contained the same 132 reports. All 528 catalog titles, summaries and image links matched the reviewed editions. We checked all 36 new canonical pages for visible and structured KitaAlef Team credit, title, description, body, reciprocal language links, source citations, time and revision. The 36 watermarked image files matched the independently generated versions. The four RSS feeds matched by title, GUID and date. Each language had nine editions and zero missing translations. The January 1 hold affects only winnipeg-halftime-score. Although the source passed the isolated checks, the publishing worker received HTTP 403 from the University of Winnipeg robots endpoint at 00:30:53 UTC. Leave publication to the existing job and recheck source permissions, freshness and daily capacity. The five older Beit Berl and Qasemi notices also have separate source holds.

### January 2 leads

A fresh review of 57 feeds yielded 39 candidate pages after removing previously used URLs and applying the freshness filter. None of the candidate headlines matched the ten usable Google Trends Israel phrases. No future editions were scheduled.

* [Clemson's account](https://news.clemson.edu/a-giant-both-in-and-of-clemson-history-dr-jerome-vincent-jerry-reel/) can lead into a lesson on checking an institutional timeline. The [college history](https://www.clemson.edu/emerituscollege/about/history.html) separates the 2003 invitation from attendance and the twentieth anniversary in 2023. Check the dates again before publication.
* [UCF's CES preview](https://www.ucf.edu/news/tomorrows-world-today-ucf-showcases-the-future-of-ai-healthy-aging-at-ces-2027/) needs publisher approval. Distinguish an announced demonstration from an observed result. Check the [event calendar](https://www.ces.tech/) again before use.
* [Milwaukee's documentary notice](https://uwm.edu/news/associate-lecturer-at-uwm-talks-about-new-documentary-about-the-underground-railroad-in-wisconsin/) links to video. Hold for a verified transcript or written primary account. The [USC degree story](https://today.usc.edu/new-usc-doctorate-prepares-geospatial-professionals-for-executive-leadership/) still failed its publisher page check. Retain the earlier Rochester and Head Start holds.

## Discovery, privacy and operations

The opening live audit checked all 14 regular sitemaps and the rolling news sitemap, 13,278 unique URLs and 107 reachable pages. The five homepage totals matched 2,132 lessons, 7,121 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. Among the 147 affected URLs, 91 still served earlier versions and 56 returned 404. All 68 earlier holds were absent from discovery. The worksheet API reported all 2,520 eligible levels at the numeric threshold. The [worksheet audit](KitaAlef-ARABIC-READING-2027-01-01.md) retains the language gaps, 630 union checks and 2,141 curriculum review pairs.

The post-merge audit counted 13,330 distinct entries across 15 maps. Of 147 tracked paths, 143 served indexable HTML with canonical links and 4 returned 404. All 27 lesson revisions, 24 worksheet paths, 52 translated activity pages and four news catalogs matched their effective revision timestamps. Catalog dates use the later of the recorded edit and the newest card publication. All 52 activity anchors and localized titles matched. All 24 English practice pages offered the expected solution disclosure. The 36 live news URLs matched their structured modification dates. All four outstanding Winnipeg paths returned 404 and were absent from the sitemaps. The post-deployment discovery check covered 159 reachable URLs. The five homepage totals matched 2,135 lessons, 7,129 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games. The live worksheet API retained 2,520 satisfied groups. Item-level worksheet review stays with the worksheet track. The [existing inspection lists](../content/completion/worksheet-civics-dec31-pending.json) retain 2,604 pending and 253 additional unresolved URLs. Another 75 distinct tracked paths go beyond those lists. The evidence file retains each URL.

All 16 anonymous live dashboard and export requests withheld private data with noindex and no-store. In the isolated build, only the synthetic super-admin could read the national summary and download its CSV. Guest, teacher and classroom admin sessions were denied. Production super-admin access, physical devices and actual report delivery remain unverified.

The December 31 logs confirm nine Search Console sitemap submissions at 13:15 UTC and one inspection at 03:19 UTC. The earlier 7,262 of 13,278 aggregate predates the new release. Nine IndexNow publication pings each returned HTTP 200 for all four language URLs. No Google or Bing result confirms indexing for the new URLs. At 00:30 UTC the existing worker took over after the previous instance stopped, GA4 reported api-disabled and both report and alert checks ran. Render blocks external database connections. We left its allowlist unchanged and used logs for worker receipts.

At 00:34 UTC there was no release crawl completion, bulk IndexNow receipt or new URL Inspection verdict for this merge. The runner checks the full release inventory before the next cycle. Carry all lesson revisions and the Winnipeg hold forward.
