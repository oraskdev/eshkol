# Private tutors, stage 1 (joining) implementation plan

**Goal:** tutors can join a free pre-registration board in Hebrew, Arabic, English and Russian; the super admin reviews every ad and can import tutors who gave written consent.
**Spec:** `docs/superpowers/specs/2026-12-26-tutors-board-design.md` (stage 1). Executed natively in one session; the owner already asked to start.

## Constraints
- Additive migration only. Nothing about a tutor is public in stage 1 except the total, and only from 10 tutors.
- The owner's file of tutors is uploaded in the admin screen. It is never committed, logged or kept after the import.
- No AI service. No links, e-mails or phone numbers in a name, place or description.
- Max 3 ads per account. Only `/tutors` is indexable.

## Decisions made while planning
- An ad from an unverified account is stored but stays out of the review queue until the e-mail is verified, so a tutor who verifies on another device loses nothing.
- An edit keeps the approved version (`live`) until the new one (`draft`) is approved. `revision` stops an approval of text the reviewer did not see.
- An imported ad has a contact e-mail and no account. It is claimed when a verified account with the same e-mail opens the page, and can be removed from a private link in the notice e-mail. A removed address is kept only as a keyed fingerprint, so a second import cannot bring it back.
- Phone numbers are not collected: contact will go by e-mail relay.

## Tasks
1. `src/lib/tutors/{options,cities,parse}.ts` (shared with the browser) and `ad.ts` (validation). Test: `tests/tutors-parse.test.ts`.
2. `TutorAd`, `TutorOptOut`, `src/lib/tutors/{ads,import,mail}.ts`. Test: `tests/tutors.test.ts`.
3. API `/api/learning/tutors`, account export and deletion, e-mails and the verification page in the reader's language.
4. `/tutors`, `/tutors/join`, `/tutors/manage`, dictionaries, privacy and terms.
5. `/admin/growth/tutors`: queue, approved ads, import.
6. Navigation, sitemap, tests, production build, browser check.

## Review focus
- The account is deleted while an ad waits, or while an unclaimed import holds the same e-mail: everything goes.
- The tutor edits while the admin approves: the unseen text is not approved.
- The same file is imported twice, or includes someone who removed themselves: no duplicates, no return.
- A Hebrew Excel export (Windows-1255, BOM, `;` or tab separators) reads correctly.
- Phone digits written with spaces, dashes or Arabic digits are still caught, while price ranges are not.
