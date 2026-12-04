# Worksheet UX and curriculum correction — owner request, 4 December 2026

## Implemented in this change

- The worksheet finder now selects subjects using age-matched learning evidence. It removes duplicate single-grade spelling aliases in the visible selector, keeps existing links and filters, and updates the subject menu immediately when age changes.
- Automated worksheet coverage now requires a source lesson that matches the age. Clearly inappropriate advanced topics are excluded for younger cohorts. Missing age/subject evidence remains an unmapped curriculum task, not a completed item. No existing canonical is deleted.
- The public coverage endpoint preserves the previous catalogue fields and adds `eligibleSubjectsByBand`, `eligiblePairCount`, and `eligibleCoverage`. These measure named, source-backed age/subject/level cells without multiplying wildcard and alias choices. Raw historical snapshots remain historical and are not comparable to the new denominator.
- The public worksheet cards contain a real sample task and an explicit preview link. Each standalone detail page has a readable paper-style preview with a logo, faint brand mark, actual available task content, answer lines, and the domain. It is a content preview, not a pixel-identical PDF viewer; no protected PDF or solution key is exposed.
- The PDF renderer retains its existing mark, canonical QR and domain on normal worksheet and solution pages. Buffered overflow pages are also stamped before output.
- New regression tests cover inappropriate combinations, same-age source selection, samples, and the coverage worker.

## Required before a production merge

1. Rebase onto the latest production/handoff changes without discarding the hourly content batches. Do not run overlapping authors against the same jobs.
2. Run `npm test`, `npm run typecheck`, `npm run build`. Correct failures; do not loosen unrelated existing tests. Run existing browser journeys.
3. Audit the complete live worksheet inventory using the new eligibility fields, with explicit categories: eligible, unsupported/unmapped (editorial assessment), incompatible. Do not imply curriculum certification. Cross-check labels against official curriculum and add genuinely relevant missing age-matched lessons before opening new coverage targets. Keep all valid published worksheets.
4. Test age changes, clear/reset, existing deep links, keyboard and no-JavaScript form submit. Verify preschool never offers tertiary algebra or calculus and primary grades do not offer academic-only topics. Test sensible grade 1 arithmetic and English, preschool music, high-school mathematics and university linear algebra. Ensure appropriate but as-yet unmapped topics are queued for assessment, not silently forgotten.
5. Capture real screenshots at 320/390/430/768/1440 CSS pixels for homepage, finder, filtered cards, short and long worksheet preview, table/code/diagram/RTL sample, kindergarten, student, teacher, navigation and contextual authentication. Check typography, overflow, white-background logo artifacts, safe-area navigation, contrast, focus and readable actions. Fix any visual defects found. This patch has not undergone visual browser verification.
6. On every tested worksheet export (including solutions, continuations, long text and Studio-generated papers) verify visible KitaAlef watermark, logo and domain on every page and decode canonical QR. Test black-and-white print, PDF pagination, source citations and blank-page/overlap absence. Check signed downloads, anonymous denial, cross-account denial and contextual registration return. Review old cached output if applicable, without opening protected endpoints.
7. Preserve anonymous reading and previews, public canonicals, all fourteen sitemaps, original private classroom isolation, analytics and news. Keep originals gated server-side; browser printing of a public preview cannot be absolutely prevented and must retain its brand.
8. Update `docs/KitaAlef-SEO-FULL.md`, generated coverage state and matrix, and the hourly continuation instructions with the corrected eligible denominator and verified results. The old 27,880 Cartesian combinations are diagnostic only; never treat them as the work target. Do not publish nonsense to increase counts.
9. After successful staged QA, merge and deploy through the existing safe release process. Report the actual deployed commit, screenshots, recalculated eligible counts, and tests. Do not describe this branch as live before verification.

No credentials, child records, private images, payment settings, user data, or deployment configuration changes are authorized by this patch. No new AI spending cap is implied.
