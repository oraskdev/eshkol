# לקרוא כמו עורכים בכיתה ז׳

[טענה וראיה בטקסט ובטבלה](https://kitaalef.com/learn/reading-claims-evidence) · [סינון לפי גיל ונושא](https://kitaalef.com/worksheets?band=%D7%96&subject=%D7%A2%D7%91%D7%A8%D7%99%D7%AA+%D7%95%D7%90%D7%95%D7%A8%D7%99%D7%99%D7%A0%D7%95%D7%AA&level=) · [תוצאות הבדיקות](../content/completion/grade-seven-evidence-live.json) · [הפערים לפי רמה](../content/completion/worksheet-eligible-status.json)

## דפי העבודה

- [מי באמת נשאר בספרייה?](https://kitaalef.com/worksheets/evidence-library)
- [האם הצל הציל את השתילים?](https://kitaalef.com/worksheets/evidence-garden)
- [מי זכאי לכרטיס למופע?](https://kitaalef.com/worksheets/evidence-stage)
- [איזו הודעה על הגשר תקפה?](https://kitaalef.com/worksheets/evidence-bridge)
- [האם כל השכבה רוצה גינה?](https://kitaalef.com/worksheets/evidence-survey)
- [מה מבטיחה מודעת התיקונים?](https://kitaalef.com/worksheets/evidence-repair)
- [הספירה החסרה על הגג](https://kitaalef.com/worksheets/evidence-birds)
- [שני קולות על הסיור במוזיאון](https://kitaalef.com/worksheets/evidence-museum)
- [מה נשמט מהציטוט בתסכית?](https://kitaalef.com/worksheets/evidence-podcast)
- [מה באמת הוחלט על החולצה?](https://kitaalef.com/worksheets/evidence-uniform)
- [איזה שביל באמת קצר יותר?](https://kitaalef.com/worksheets/evidence-route)

## התאמה לגיל ולרמה

[מיפוי בשפת אם עברית לכיתה ז׳ של ראמ״ה](https://rama.gov.il/tools/mipuy-heb-7) משמש אסמכתה לגיל ולתחום. הקטעים, הטבלאות וכל 44 המשימות נכתבו במיוחד לדפים אלה. בכל דף מאתרים מידע מפורש, בוחנים מילה או קשר בין משפטים, בודקים טענה מול נתונים ומנסחים מסקנה מנומקת. למשל, בדף על התצפית בגג לומדים מה ההבדל בין אפס ציפורים לבין היעדר תצפית. התשובות הפתוחות מציעות ניסוח אפשרי.

## Production checks on 14 December 2026

[PR #552](https://github.com/oraskdev/eshkol/pull/552) · [Production build and browser CI](https://github.com/oraskdev/eshkol/actions/runs/49418046112/job/152110755246)

The starting application was fd28287c. Both branches were at 85dfefc8 with only evidence changes since that release. All ten prior economics worksheets were in the coverage API and canonical worksheet sitemap. All five Grade 7 Hebrew literacy selections were empty. Render dep-dcg7polbedkc73f4fh90 served `d83ee006baf9bf447b2935e500d911d9d6e4e2e9` at Mon Dec 14 23:50:51 UTC 2026. Six progress checks returned HTTP 502 during the switch. The live release then matched the expected commit and passed verification.

- TypeScript and 1,485 tests passed locally. The answer review covered all four tasks on each page. Tests recomputed numbers from tables, applied conditions and checked that written responses contained the relevant evidence.
- Each named filter led to its matching task on eleven pages. The all-levels filter returned exactly eleven unique URLs. All linked back to the lesson, which linked directly to every worksheet. The grade directory and both filtered catalogs included the new material. Checks covered title searches, the broader Hebrew filters and exclusion from grades 6, 8 and 9. The passages, prompts and tables were public. Worked explanations stayed inside the protected originals.
- Eleven protected originals returned 200 to the requesting account with no-store. Anonymous and other-account attempts returned 401 and 403 respectively. Every page of the twenty-two A4 pages carried a logo, watermark, domain, source link and a QR code to its worksheet. All eleven public first-page WebP images decoded to the same QR destinations. The maximum mean grayscale difference for a preview body against the PDF render was 1.119 on a scale of 0 to 255.
- Tested RTL at 320, 390, 430, 768 and 1440 pixels, keyboard zoom and focus restoration, retry after a preview error, touch size and installed app navigation. The automated accessibility rules found no violations in the tested views. Incomplete checks are listed separately in the evidence.
- The sitemap index and 15 child maps passed XML validation, including all 14 content maps and the language map. The 12 public pages passed direct status, canonical, indexability, heading, description and lastmod checks. Filter combinations remain noindex. All five homepage counters matched the public catalogs at five widths, with 2,037 lessons, 5,726 worksheets, 2,257 magazine guides, 400 coloring pages and 32 games.

## Eligible coverage

Under age-matched-source-v1, 637 eligible pairs produce 2,548 difficulty cells. Four Grade 7 literacy cells crossed the threshold. The broader Grade 7 Hebrew filter also gained the eleven URLs and was already above target. The sitewide count rose from 1,280 to 1,284 qualifying cells. Of the 1,264 below target, 335 are empty. The remaining deficit is 9,201 placements across levels. Each URL counts once in a union, even if it has a distinct exercise at every level.

Independent URL unions matched for all 637 eligible pairs. Of these, 345 reached ten distinct URLs overall and 313 reached ten at every difficulty. The separate curriculumReviewByBand list excludes 2,287 unverified pairs from the denominator.

## Discovery follow-up

On 14 December UTC the existing Search Console job completed eight inspection batches of 150 by 01:28:45, reaching the daily limit. That snapshot reported 2,573 indexed among 11,060 then known. One sitemap submission was logged at 06:30:04. IndexNow reported 11 URLs submitted at 23:19:53 with 11,226 known before this release. No later batch receipt was visible as of 23:52 UTC. All twelve new URLs are pending submission verification and individual inspection within the existing limits.

The openPaths list retains 236 unique paths for the existing inspection workflow. No individual Google indexing or ranking outcome is claimed. Keep the next batch restricted to one eligible pair and recheck the release, authoring evidence and all URL unions before assigning credit.
