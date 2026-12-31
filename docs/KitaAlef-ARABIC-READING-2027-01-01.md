# Arabic reading in grades 10–12 and live worksheet coverage

January 1, 2027 in Jerusalem · 2026-12-31T22:43:56+00:00 · [PR #833](https://github.com/oraskdev/eshkol/pull/833) · [Browser and installed app workflow](https://github.com/oraskdev/eshkol/actions/runs/53047786210) · [Evidence, test results and URL lists](../content/completion/worksheet-arabic-jan01-pending.json)

## Deployment

Both branches began at 86e4e0a3. The regular merge e58249a9bf84b10866d1959a81d408d837f4b0eb reached the Render branch and kitaalef-v2-handoff. Render canceled dep-dcrdjhivcj2c73an57f0 because the workspace had exhausted the billing period's build pipeline minutes. At 2026-12-31T22:42:42.972Z the public progress endpoint still reported 60cf3eaf82fcbee2bd990ddb1fcf3e5da4eaeb69 on dep-dcqu5n6k1f9s739g5ka0. These counts exclude the new pages. We left the existing workers, queue, spending limits, rollback and access policies unchanged.

All [88 previous paths](KitaAlef-ENGLISH-READING-2026-12-31.md) remain pending with these 11. Of the 99 paths checked after merge, 16 returned 404 and 83 returned indexable canonical pages on the earlier release. The three Arabic subject collections have no live revision date. Their parent grade pages still show December 30. The local learning and worksheet sitemaps use 2026-12-31T22:18:11.048Z for this batch.

## What the coverage numbers mean

The live [coverage API](https://kitaalef.com/api/learning/worksheet-coverage) and [worksheet sitemap](https://kitaalef.com/sitemaps/worksheets.xml) matched on 7,121 unique worksheet URLs. The age-matched-source-v1 list contains 630 subject and age pairs across 17 exact bands. Its four named levels are בסיס, ביניים, יישום and העמקה. We independently recomputed each set from URLs and compared the combined filters to the union of all four levels. A paper serving several levels still contributes one URL to that union.

| Production measure | Passed | Exactly ten | Minimum |
| --- | ---: | ---: | ---: |
| Eligible levels | 2,520 / 2,520 | 1,055 | 10 |
| All-level unions | 630 / 630 | 119 | 10 |
| Distinct prompts with an age-matched lesson | 2,520 / 2,520 | 1,197 | 10 |

The exact-band check also passed after excluding generic preschool matches. The static check used 6,619 print records and 25,965 tasks, inspecting solution fields and distinct prompts per level. The [print manifest](../content/completion/worksheet-fc6b18ce-live.json) covers 13,238 pages. These automated checks establish coverage and print structure. They do not certify every answer or age judgment independently.

All 119 minimum-size unions and 50 additional filtered pages matched the expected link sets. Filters carry noindex with the unfiltered catalog as canonical. The [curriculum assessment](../content/completion/worksheet-eligible-status.json) keeps 2,141 unsupported pairs outside the denominator. Two age-held records and 13 lesson links need review. Six links have no age overlap. The evidence lists each. [Road safety PR #724](https://github.com/oraskdev/eshkol/pull/724) remains unmergeable. Its seven worksheets and three lessons are excluded.

## Hebrew instructions

| Live cohort | Hebrew papers per level | Groups below ten |
| --- | ---: | ---: |
| Arabic, ages 5–6 | 4 | 4 |
| Civics, grades 5–6 | 8 | 8 |
| Hebrew calendar, grades 7–9 | 8 | 12 |
| Arabic, grades 10–12 | 6 | 12 |

The 36 groups across nine pairs are a separate language check. Requiring a same-grade lesson adds four grade 3 measurement and time groups at nine. After [civics](KitaAlef-CIVICS-2026-12-31.md), [calendar](KitaAlef-CALENDAR-WINDOWS-2026-12-31.md) and this batch, the local comparison leaves four groups for Arabic ages 5–6, or eight with the stricter lesson check. For Hebrew instructions use the worksheet language and verify the actual prompts. A Hebrew title can contain an Arabic quotation.

## Reading a primary text

The [Arabic edition of the Universal Declaration of Human Rights](https://www.ohchr.org/en/human-rights/universal-declaration/translations/arabic) supplied the reading excerpts. The new [lesson](https://kitaalef.com/learn/arabic-rights-close-reading) uses article 24 to compare a headline with a source. Each worksheet has a glossary or reading strategy and four tasks with separate reasoned solutions. The grade collections add different tasks about quantifiers, a pronoun and an upper limit.

| Pending worksheet | Text | Independent answer check |
| --- | --- | --- |
| [Receiving and sharing news](https://kitaalef.com/worksheets/arabic-news-verbs-g1012) | Article 19 | Expand both pronoun suffixes to the two nouns for news and ideas. Compare the proposed restriction to the phrase for any medium. |
| [Joining an association](https://kitaalef.com/worksheets/arabic-joining-g1012) | Article 20 | Restore the three missing words إرغام أحد على. The prohibition applies to coercion. |
| [Cost and compulsory education](https://kitaalef.com/worksheets/arabic-school-scope-g1012) | Article 26 | Compare the phrases defining free and compulsory education. The qualifier على الأقل means at least. |
| [Contributing to science](https://kitaalef.com/worksheets/arabic-science-reference-g1012) | Article 27 | Check each preposition and replace the pronoun with the scientific progress it refers to. |

## Verification

The local production build, TypeScript, 2,403 tests across 247 files, and GitHub browser and installed app workflow passed. The build warned about the number of custom routes. The first print review found that introductory text was absent from paper. The final printed instructions contain all five excerpts. We reviewed both pages of each revised PDF, matched the excerpts to the source and checked the 16 answers. A first test incorrectly counted instruction language from the catalog's title script. The corrected test uses the underlying worksheet language.

All 15 local filters returned the same 16 unique URLs per grade and level, ten with Hebrew instructions. Eleven local canonicals passed discovery, including structured worksheet metadata, title search, lesson links, grade links and all stage anchors. All 12 existing public Arabic papers passed metadata, stage, search and backlink checks. Their watermarked previews matched the manifest and the first pages of the locally generated originals. The existing arabic-dual-forms-practice-v3 worksheet returned 401 for both the anonymous download action and the file request.

Local synthetic accounts exercised all 16 actual signed downloads. Guests received 401, another account received 403 and the authorized account received the correct no-store, noindex PDF. The 32 page footers and all 16 preview QR codes resolved to the expected canonical URLs. No production account was used. Production originals still require verification after deployment.

The local 11 pages passed layout at 320, 390, 430, 768 and 1440 px. The 12 live worksheet pages passed at 320 and 1440. Accessibility checks of main content at both endpoints found no violations. Computed contrast was at least 5.46 to 1 across 82 local and 175 live items. Browser checks included keyboard preview, retry, focus return and the save gate. Installed Chromium opened the selected stage and displayed the sign-in dialog locally and on production.

## Search and next release

The 14 regular sitemaps plus the rolling news sitemap contained 13,278 distinct public URLs. Discovery passed on 95 live pages. All five homepage totals matched the catalogs with 2,132 lessons, 7,121 worksheets, 2,260 magazine entries, 400 coloring pages and 60 games.

December 31 UTC logs recorded nine Search Console sitemap submissions at 13:15 and one inspection at 03:19. Aggregate reported indexing was 7,262 of 13,278. IndexNow acknowledged four earlier news catalogs and four Utah story revisions at 05:55. Local revision checks cover the six grade pages, lesson and four new worksheets. There is no new submission receipt or URL-specific Google or Bing verdict for this batch.

After deployment, confirm the release and repeat all 99 path checks, counts, classroom boundaries, mobile filters, print verification, discovery and provider receipts. Retain the [2,604 pending inspection paths and 253 additional unresolved paths](../content/completion/worksheet-civics-dec31-pending.json) plus the other pending revisions. The three grade parents already occur in those lists. Add the five new URLs and three Arabic collections for follow-up within existing quotas. Recheck the language gaps before the next cohort.


### Repeating the discovery check

Run this from the project root after confirming that the live release contains e58249a9bf84b10866d1959a81d408d837f4b0eb. The path list combines the previous 88 paths with this batch. Update the count and include later additions if the next release contains more changes.

```bash
unset APP_URL
node --input-type=module <<'JS'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const report = JSON.parse(readFileSync('content/completion/worksheet-arabic-jan01-pending.json', 'utf8'))
const paths = [...new Set(report.postMerge.records.map(row => row.path))]
if (paths.length !== 99) throw new Error('Check pending URL list')
execFileSync(process.execPath, ['tests/browser/discovery.mjs', ...paths], { stdio: 'inherit' })
JS
```

For each of the 83 previously reachable URLs, compare the content and sitemap revision with the change that triggered the check. A successful HTTP response alone also occurred before deployment.
