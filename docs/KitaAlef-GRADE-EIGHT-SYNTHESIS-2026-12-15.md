# מיזוג מידע בכיתה ח׳

[כתיבת סיכום משווה מתוך טקסט וטבלה](https://kitaalef.com/learn/merging-sources-grade-eight) · [סינון לפי גיל ונושא](https://kitaalef.com/worksheets?band=%D7%97&subject=%D7%A2%D7%91%D7%A8%D7%99%D7%AA+%D7%95%D7%90%D7%95%D7%A8%D7%99%D7%99%D7%A0%D7%95%D7%AA&level=) · [תוצאות הבדיקות](../content/completion/grade-eight-synthesis-live.json) · [הפערים לפי רמה](../content/completion/worksheet-eligible-status.json)

## דפי העבודה

- [המעבר החדש ושתי דרכים לספור](https://kitaalef.com/worksheets/synthesis-crossing)
- [באיזו שנה נפתח הקולנוע?](https://kitaalef.com/worksheets/synthesis-archive)
- [האם הרוב בעד שינוי התפריט?](https://kitaalef.com/worksheets/synthesis-canteen)
- [מי יכול להגיע לחזרה המשותפת?](https://kitaalef.com/worksheets/synthesis-rehearsal)
- [מה נשאר בחוף אחרי מבצע הניקיון?](https://kitaalef.com/worksheets/synthesis-shore)
- [האם הכתוביות כבר זמינות לכולם?](https://kitaalef.com/worksheets/synthesis-captions)
- [זמן הנביטה והזרעים שלא נבטו](https://kitaalef.com/worksheets/synthesis-seeds)
- [האם שתי הכתבות הן שני אישורים?](https://kitaalef.com/worksheets/synthesis-translation)
- [האם החיסכון במים הגיע ליעד?](https://kitaalef.com/worksheets/synthesis-water)
- [ממוצע לתחנה או ממוצע להמתנה?](https://kitaalef.com/worksheets/synthesis-bus)

## התאמה לגיל ולרמה

[מבדק הבנת הנקרא בשפת אם עברית לכיתה ח׳ של ראמ״ה](https://rama.gov.il/tools/tnufa-heb-reading-8) משמש אסמכתה לגיל ולתחום. הקטעים, הטבלאות וכל 40 המשימות נכתבו במיוחד לדפים אלה. בכל דף משווים בין מקורות, בודקים כיצד בחירת מילים משפיעה על המשמעות ומנסחים סיכום שמייחס כל טענה למקורה. לדוגמה, בדף על הקולנוע משווים בין תאריך של הזמנה להקרנה בחצר ובין תאריך של כרטיס לבכורה באולם. התשובות הפתוחות מציעות ניסוח אפשרי.

## Production checks on 15 December 2026

[PR #554](https://github.com/oraskdev/eshkol/pull/554) · [Production build and browser CI](https://github.com/oraskdev/eshkol/actions/runs/49427718642/job/152144389463)

The starting application was d83ee006. Both branches were at a573a5ca with only evidence changes since that release. All eleven prior Grade 7 Hebrew literacy worksheets were in the coverage API and canonical worksheet sitemap. All five Grade 8 Hebrew literacy selections were empty. Render dep-dcg8mpon74is7390i920 served `da6947884943afaf42ba7fdfc448d5ff66314d51` at Tue Dec 15 00:50:45 UTC 2026. The cloud connection dropped during the build. After reconnection the live commit matched. The browser checks were repeated successfully after refreshing the workspace TLS pin from a system-verified connection. No service or application settings were changed.

- TypeScript and 1,490 tests passed locally. The answer review covered all 40 tasks across ten pages. Tests recomputed numbers from tables, applied conditions and checked that written responses contained the relevant evidence.
- Each named filter led to its matching task on ten pages. The all-levels filter returned exactly ten unique URLs. All linked back to the lesson, which linked directly to every worksheet. The grade directory and both filtered catalogs included the new material. Checks covered title searches, the broader Hebrew filters and exclusion from grades 7, 9 and 10. The passages, prompts and tables were public. Worked explanations stayed inside the protected originals.
- Ten protected originals returned 200 to the requesting account with no-store. Anonymous and other-account attempts returned 401 and 403 respectively. Every page of the twenty A4 pages carried a logo, watermark, domain, source link and a QR code to its worksheet. All ten public first-page WebP images decoded to the same QR destinations. The maximum mean grayscale difference for a preview body against the PDF render was 1.218 on a scale of 0 to 255.
- Tested RTL at 320, 390, 430, 768 and 1440 pixels, keyboard zoom and focus restoration, retry after a preview error, touch size and installed app navigation. The automated accessibility rules found no violations in the tested views. Incomplete checks are listed separately in the evidence.
- The sitemap index and 15 child maps passed XML validation, including all 14 content maps and the language map. The 11 public pages passed direct status, canonical, indexability, heading, description and lastmod checks. Filter combinations remain noindex. All five homepage counters matched the public catalogs at five widths, with 2,038 lessons, 5,736 worksheets, 2,257 magazine guides, 400 coloring pages and 32 games.

## Eligible coverage

Under age-matched-source-v1, 637 eligible pairs produce 2,548 difficulty cells. Four Grade 8 literacy cells crossed the threshold. The broader Grade 8 Hebrew filter also gained the ten URLs and was already above target. The sitewide count rose from 1,284 to 1,288 qualifying cells. Of the 1,260 below target, 331 are empty. The remaining deficit is 9,161 placements across levels. Each URL counts once in a union, even if it has a distinct exercise at every level.

Independent URL unions matched for all 637 eligible pairs. Of these, 346 reached ten distinct URLs overall and 314 reached ten at every difficulty. The separate curriculumReviewByBand list excludes 2,287 unverified pairs from the denominator.

## Discovery follow-up

The last confirmed Search Console sitemap resubmission was one sitemap on 14 December at 06:30:04 UTC. The 15 December run had not yet reached that time. On 15 December the existing URL Inspection runner logged 149 checks at 00:25:37 UTC and 150 at 00:38:56. The second snapshot counted 2,714 indexed among 11,238 then known. IndexNow reported 12 URLs submitted at 00:16:46 with 11,238 known. These observations predate the release. As of 00:52 UTC no post-release batch receipt or individual indexing evidence was available for the new URLs. Keep them pending under the existing caps.

The openPaths list retains 247 unique paths for the existing inspection workflow. No individual Google indexing or ranking outcome is claimed. Keep the next batch restricted to one eligible pair and recheck the release, authoring evidence and all URL unions before assigning credit.
