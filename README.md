# KitaAlef · כל ישראל לומדת

The public Hebrew learning library, magazine and news service run alongside the existing invitation-only classroom on [kitaalef.com](https://kitaalef.com). The [national release runbook](docs/national-release.md) covers publication, authentication, Render scheduling, verification and recovery.

## Existing invitation-only classroom

# אשכול – א׳1 · ESHKOL A1

**כיתה אחת, עולם שלם של הרפתקאות.**

A private, invite-only, Hebrew-first (RTL) PWA for one first-grade class: a magical world of
mini-games, stories, teacher missions, a virtual pet and achievements — for the children,
their parents, the homeroom teacher and the class admin.

Not a social network. No public sign-up, no chat between children, no ads, no purchases,
no third-party analytics, no rankings.

---

## Contents

1. [What is inside](#what-is-inside) · 2. [Stack](#stack) · 3. [Local setup](#local-setup) ·
4. [Environment variables](#environment-variables) · 5. [Database, migrations, seed](#database-migrations-seed) ·
6. [Real names stay out of git](#real-names-stay-out-of-git) · 7. [How invites work](#how-parent-invites-work) ·
8. [Admin how-tos](#admin-how-tos) · 9. [Adding a game](#adding-a-game) · 10. [Nikud](#nikud-with--without-vocalisation) ·
11. [AI](#ai-configuration) · 12. [Google sign-in](#google-sign-in) · 13. [Privacy architecture](#privacy--security-architecture) ·
14. [Deploying to Render](#deploying-to-render) · 15. [Tests](#tests) · 16. [Status](#status-complete--mvp--next) ·
17. [Troubleshooting](#troubleshooting)

---

## What is inside

| Zone | Route | Who | What |
| --- | --- | --- | --- |
| Public | `/`, `/about`, `/privacy`, `/terms`, `/login`, `/forgot`, `/invite` | anyone | Committee sales information and family entry points |
| Onboarding | `/onboarding/*` | invited parent | code → confirm child → account (password or Google) → consent → photo → avatar/profile → enter |
| Child world | `/world/*` | parent session (optionally locked in *child mode*) | guided tour with the hero's explainer video, home, virtual classroom, world map (8 zones), games hub, 8 games, pet, stories, achievements, birthdays, printables, profile, gallery |
| Parent zone | `/parent`, `/parent/settings` | parent | own child only: progress, teacher notices, photo, avatar, consents, deletion request, password |
| Teacher zone | `/teacher/*` | teacher, admin | dashboard, missions, announcements, birthday planner, class progress, hand out badges |
| Admin zone | `/admin/*` | admin | visitors panel, e-mail inbox, role management (super admin), dashboard, roster + bulk import, invite codes (+ printable cards, CSV export), teachers/accounts, stories + game toggles, AI tools, analytics + live users, branding/hero/themes, privacy & deletion, demo tools |

**Roles:** `ADMIN`, `TEACHER`, `PARENT`, and `CHILD_VIEW` — the *active* role of a session that was
handed to the child ("מצב ילדים"); grown-up zones stay locked until the parent re-enters the
password (or, for Google-only accounts, answers a grown-up arithmetic question).

**25 playable games** across the eight worlds. The first eight: racing 🏎️, penalty kicks ⚽, treasure
hunt 💎, memory 🃏, letter catcher 🔤, math monsters 👾, maze 🧭, colour & paint 🎨. The other
seventeen are *class games*, in which **the children of the class are the characters**: coin-counting
pirates, the map-puzzle expedition crew, pit-stop drivers, safe road crossing, dino-egg keepers,
fossil diggers, spelling classmates' names on a rocket, sorting astronauts, bubble divers, sea
patterns, a birthday cake for a classmate, candy-shop customers, the basketball team, a whole-class
relay race, first-letter-of-a-name balloons, carousel rhymes and the class band. Memory cards are
classmates' faces too. Games get classmates through `useClass()` (`src/games/class-context.tsx`):
first name + cartoon avatar only, under the same consent rule as the classroom screen. Every game
gets three difficulty levels, stars/coins, pet XP,
achievement checks, automatic mission completion and a gentle "time for a break" hint after 20 minutes.

**Brand:** an original glossy grape-cluster mark (*eshkol* = cluster), animated splash, loading
animation, PWA icons, and a parametric cartoon avatar in which **every child wears the same school
shirt** (colour and the two text lines are configurable; the emblem is a clean white outline with
no watermark or background patch).

## Stack

Next.js 16 (App Router, Server Actions, `proxy.ts`) · React 19 · TypeScript (strict) · Tailwind CSS 4 ·
Prisma 6 + PostgreSQL · Phaser 3 (lazy-loaded, 4 of the games) · Framer Motion · canvas-confetti ·
sharp · bcryptjs · Vitest. Fonts (Rubik + Fredoka, both with Hebrew + nikud) are bundled — no font CDN.

```
prisma/            schema, migrations, seed (seed-core.ts is shared with the production bootstrap)
src/app/           routes (public, onboarding, world, parent, teacher, admin, api)
src/games/         one folder per game + GameShell (difficulty → play → rewards) + PhaserStage
src/lib/           domain logic — pure rules (pet, rewards, achievements, permissions, dates, nikud)
src/lib/services/  database services (onboarding, progress, pets, photos, privacy, stats)
src/components/    brand, avatar, pet, world, staff and UI components
tests/             unit + integration tests (real PostgreSQL)
```

## Local setup

Requirements: Node 20+ (22 recommended) and PostgreSQL 14+.

```bash
npm install
cp .env.example .env            # then edit DATABASE_URL etc.
createdb eshkol && createdb eshkol_test
npm run db:deploy               # apply migrations
npm run db:seed                 # classroom, admin, teacher, roster, sample content
npm run dev                     # http://localhost:3000
```

Log in at `/login` with `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`. If no password was set the seed
prints a generated one once.

Other scripts: `npm run build`, `npm start`, `npm run typecheck`, `npm test`, `npm run icons`
(regenerates the PWA icons from the brand mark), `npm run db:reset`.

> The service worker (offline page, installability) is only registered in production builds:
> `npm run build && npm start`.

## Environment variables

See [`.env.example`](.env.example) — every variable is documented there.

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | PostgreSQL connection |
| `SESSION_SECRET` | yes (prod) | signs the onboarding cookie and the grown-up gate (`openssl rand -hex 32`) |
| `STORAGE_DIR` | yes (prod) | private file storage; on Render the persistent disk, `/var/data` |
| `APP_URL` | yes (prod) | public origin, e.g. `https://kitaalef.com` (OAuth redirect, invite cards) |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | first boot | first admin account |
| `SEED_TEACHER_EMAIL` / `SEED_TEACHER_PASSWORD` | first boot | teacher account |
| `SEED_DATA_B64` or `SEED_*_NAME` | optional | real names for the first seed (see below) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | optional | Google sign-in |
| `OPENAI_API_KEY`, `OPENAI_MODEL` | optional | AI tools; everything works without them |
| `AVATAR_AI_ENABLED`, `OPENAI_IMAGE_MODEL` | optional | photo → cartoon avatar through OpenAI (off by default) |
| `NIKUD_ENABLED`, `NIKUD_DEFAULT` | optional | site-wide nikud switch |
| `SEED_SUPERADMIN_EMAIL` / `SEED_SUPERADMIN_PASSWORD` | optional | the super admin — the only account that can grant or revoke the ADMIN role (defaults to the first admin) |
| `RESEND_WEBHOOK_SECRET` | optional | signing secret of the inbound-mail webhook (admin inbox) |
| `RESEND_API_KEY`, `EMAIL_FROM` | optional | "forgot password" e-mails through Resend (the sending domain must be verified there) |
| `TEST_DATABASE_URL` | tests | **wiped on every test run** — must contain `test` in its name |

## Database, migrations, seed

```bash
npm run db:migrate      # dev: create + apply a migration after editing prisma/schema.prisma
npm run db:deploy       # prod/CI: apply existing migrations
npm run db:seed         # idempotent — safe to run again
```

The schema covers: `User`, `Session`, `ClassRoom`, `TeacherProfile`, `ParentProfile`, `ChildProfile`,
`InviteCode`, `ConsentRecord`, `ChildPhotoAsset`, `AvatarAsset`, `Mission`, `MissionCompletion`,
`Announcement`, `Game`, `GameSession`, `Achievement`, `ChildAchievement`, `Pet`, `PetEvent`, `Story`,
`StoryView`, `ActivityLog`, `AuditLog`, `AppSetting`, `ThemeSetting`, `BirthdayEvent`, `AIUsageLog`,
`GeneratedContent`, `DeletionRequest`, `NikudCache`, `PasswordReset`, `PageView`, `InboxMessage`. `Role` is an enum.

**Multi-class ready:** every child, mission, story, announcement, theme and setting belongs to a
`ClassRoom`. Only class A1 is seeded and `getClassRoom()` (in `src/lib/classroom.ts`) currently
returns the first classroom — to add classes, resolve the classroom there (by sub-domain, path or
the user's membership) and add a class picker to the admin zone.

Production start (`npm run start:prod`) runs `prisma migrate deploy`, then `prisma/bootstrap.ts`
(the same idempotent seed), then `next start`.

## Real names stay out of git

This repository can be public, so **no child's name, the teacher's name or any child artwork is
committed.** The seed uses, in this order:

1. `SEED_DATA_B64` — the JSON below, base64-encoded, as a private environment variable
   (`base64 -w0 prisma/seed.local.json`). Handy for the first production boot.
2. `prisma/seed.local.json` — git-ignored. Copy `prisma/seed.local.example.json` and fill it in.
3. `SEED_TEACHER_NAME`, `SEED_HERO_NAME`, `SEED_SCHOOL_NAME`, `SEED_CITY`.
4. Otherwise obvious placeholders: ten children named `ילד/ה 1…10`, flagged "דוגמה".

Optional hero artwork and intro video: put `assets/private/hero.jpg` / `intro.mp4` / `intro-poster.jpg`
(git-ignored) before seeding, or upload it later
in **Admin → מיתוג והגדרות → גיבור הכיתה**. It is stored in private storage and only served to
signed-in users.

To replace placeholders with the real class later: **Admin → נתוני דוגמה → ניקוי ילדי דוגמה**, then
**Admin → תלמידים → ייבוא רשימה שלמה** (paste `last name, first name` lines straight from the class list).

## How parent invites work

1. The admin adds children (one by one or by pasting the class list). Every child gets a personal,
   single-use code such as `A1-K7QM-X3RD` (no look-alike characters).
2. **Admin → קודי הזמנה → הדפסה** prints cut-out invitation cards; hand each family its own card.
3. The parent opens the site → "יש לי קוד הזמנה" → types the code → sees the child's first name and
   confirms → creates an account (e-mail + password, or Google) → gives consent → uploads a photo
   (optional) → builds the cartoon avatar → enters the world.
4. **Each code works twice.** After the parent has finished registering, typing the same code on the
   child's own phone/tablet connects it as *the child's device*: it goes straight into the world in
   locked child mode (no e-mail or password, no access to the parent zone, photo or settings, and it
   can never unlock them). A code connects one device; the parent (*הגדרות → המכשיר של…*) or the admin
   (*קודי הזמנה → איפוס מכשיר*) can disconnect it and re-arm the code.
5. Both uses are claimed atomically, so a code can never create a second account or a second device. Ten wrong
   confirmations lock a code; the admin can regenerate or revoke any unused code.

Consent (recorded per item, per child, with a version and timestamp in `ConsentRecord`):
guardian status, photo upload, cartoon-avatar creation, private class content, right to deletion —
plus an *optional* "show my child's cartoon avatar to the other families" consent, which can be
switched on/off at any time in the parent settings.

## Admin how-tos

- **Choose the class hero:** *Admin → תלמידים → 👑 גיבור* on any row, or *Admin → מיתוג והגדרות →
  גיבור הכיתה* (title, greeting, optional artwork). The hero greets everyone on the home screen and
  is spotlighted in the classroom — while every child keeps their own avatar, seat, pet and badges.
- **You are also a parent:** *Admin → תלמידים → 🔗 הילד/ה שלי* links a child to your own account
  (and records your consent), so you can play as your child from the admin login.
- **School / class branding:** *Admin → מיתוג והגדרות* — app name (Hebrew + English), slogan, school,
  city, class, year, the uniform shirt (two text lines + colour), class gallery switch, seasonal mode.
  The PWA manifest, page titles, splash, invite cards and certificates all follow these settings.
- **Intro video ("the hero explains"):** *Admin → מיתוג והגדרות → סרטון ההסבר* — upload an MP4 (≤ 25 MB) and
  an optional poster. It appears on the guided-tour screen (`/world/tour`), on the children's home
  screen and right after onboarding. It is stored privately and served with access control and
  HTTP Range support for signed-in class members.
- **Teacher:** *Admin → מורים* — create the account, edit the display name/title, reset passwords.
- **Class gallery:** off by default. When on, it shows only children whose parent gave the optional
  consent *and* whom you marked "מוצג" — and always the cartoon avatar, never a photo.
- **Deletion requests:** *Admin → פרטיות ומחיקה* — execute or reject parents' requests, or delete
  proactively. Every sensitive action is written to the audit log shown on the same page.

## Super admin, visitors panel and inbox

- **Super admin.** One account (`SEED_SUPERADMIN_EMAIL`) carries `isSuperAdmin`. Only it can create
  admins or change a user's role (*Admin → מורים ומנהלים → הרשאות ניהול*). Other admins cannot reset,
  disable or demote a super admin, nor reset/disable each other. A role change signs the user out.
- **Teacher is view-only by default.** The teacher can always *see* her dashboard, missions,
  announcements, celebrations and class progress, but every ability to *change* something is a switch
  owned by the super admin (*Admin → מיתוג והגדרות → מה המורה יכולה לשנות?*): hand out kind-word badges
  (on by default), manage missions, announcements, celebrations, and her own greeting/avatar (all off
  by default). The switches are enforced in the server actions, not only hidden in the UI. The teacher
  never has access to photos, invite codes, branding, accounts, the inbox or analytics.
- **Website traffic** (Admin → תנועה באתר · חי). Optional first-party analytics for the public website.
  A choice cookie remembers consent for 180 days. With consent, a visible tab sends a heartbeat each minute.
  The panel refreshes every 30 seconds and counts active visitors over five minutes. Heartbeats do not add page views.
  Historical reports show public paths, daily visitor estimates, devices, countries and external referring hosts.
  Visitor codes rotate daily. No raw IP address is stored in either analytics table. Marketing analytics exclude classroom paths.
- **Inbox** (*Admin → דואר*). Website inquiries go directly to the inbox under Sales@kitaalef.com. Replies to sales inquiries use the KitaAlef display name. Mail sent to any address at the class domain is delivered by a signed
  Resend `email.received` webhook to `/api/webhooks/resend`, stored, threaded by sender + subject, and
  can be answered or composed from the app (replies go out from the address that was written to, with
  `In-Reply-To` set). Setup: enable *receiving* for the domain in Resend, add its MX record, create
  the webhook and put its signing secret in `RESEND_WEBHOOK_SECRET`. Mail for other domains on the
  same Resend account is ignored. Original HTML is only ever shown inside a script-less sandboxed
  frame with remote content blocked; attachments are listed but not stored.

## Adding a game

1. Add an entry to `GAMES` in `src/lib/games/registry.ts` (`playable: true`; `false` shows it as "בקרוב").
2. Create `src/games/<slug>/index.tsx` — a client component implementing `GameProps`
   (`difficulty`, `onFinish({score, maxScore})` exactly once, `sound(name)`). Use `PhaserStage` for a
   Phaser game or plain React, and `useClass()` / `<KidFace>` to put classmates in the game. No menus or
   game-over screens: `GameShell` provides them.
3. Register the lazy loader in `src/games/loaders.ts`.
4. Sync the catalogue: *Admin → נתוני דוגמה → סנכרון קטלוג* (or `npm run db:seed`).

Rewards, clamping of client-reported scores, achievements, pet XP, mission completion and analytics
then work automatically (`src/lib/services/progress.ts`).

## Nikud (with / without vocalisation)

A switch (**אָ / א**) in every top bar turns nikud on or off for the whole site, including content
the teacher writes. When on, the Hebrew text that is actually rendered is swapped for a vocalised
version served by `/api/nikud`; each sentence is vocalised once by Dicta Nakdan (an academic Hebrew
vocaliser) and then cached forever in `NikudCache`.

- **Names are masked before anything is sent** (children, parents, teacher) and restored afterwards —
  they never reach the provider and are never mis-vocalised.
- The result is rejected unless it differs from the original only by vowel marks / standard
  defective spelling, so the provider can never change what a page says.
- Not vocalised: form fields, `dir="ltr"` content (codes, e-mails, exercises) and the few words
  drawn inside game canvases.
- The first visit to a page vocalises progressively (a second or two); later visits are instant.
- `NIKUD_DEFAULT=off` starts un-vocalised; `NIKUD_ENABLED=false` removes the feature.

## AI configuration

Set `OPENAI_API_KEY` (and optionally `OPENAI_MODEL`). *Admin → כלי AI* then offers: adventure story
(class-wide or personalised for one child), personal greeting, first-grade quiz, colouring-page idea.

- Only a **first name** is ever sent. Photos are never sent unless `AVATAR_AI_ENABLED=true` *and* the
  parent presses the button in their settings.
- Every result passes a child-safety filter (`src/lib/ai/safety.ts`) and the provider's moderation
  endpoint, and is saved as a **draft** — nothing reaches children until the admin publishes it.
- Usage (kind, model, tokens, errors) is logged in `AIUsageLog` and shown on the AI page.
- Without a key the page shows a friendly disabled state and all content can be written by hand.

## Google sign-in

Optional. Create an OAuth client (type *Web application*) and set `GOOGLE_CLIENT_ID`,
`GOOGLE_CLIENT_SECRET` and `APP_URL`.

- Authorised JavaScript origin: `<APP_URL>`
- Authorised redirect URI: `<APP_URL>/api/auth/callback/google`
- Scopes: `openid email profile`

Google never creates an account on its own: a Google identity either matches an existing user
(same verified e-mail) or completes an invite that was just validated. The site stays invite-only.

## Privacy & security architecture

- **Invite-only.** There is no sign-up route. Accounts come only from a valid invite or from the admin.
- **Parent isolation.** Parent queries start from `ownChildren(auth)` (children whose `parentId` is the
  caller's profile); a child id coming from the browser is only used to pick among those. The single
  rule lives in `canManageChild()` and is unit- and integration-tested.
- **Photos.** Validated by magic bytes, size-capped (6 MB), re-encoded to WebP with sharp (EXIF/GPS
  stripped, max 1024 px) and stored outside `/public`. Served only by `/api/files/photo/[childId]`
  to that child's parent and the admin — not to teachers, not in child mode, never to other families.
- **Shared views use cartoons.** Classroom and gallery render the SVG avatar. Other families see a
  child's *customised* avatar only with the parent's optional consent; otherwise a generic character.
- **Last names** are visible to the admin only. Children, parents and the teacher's child-facing
  views show first names / nicknames.
- **Password recovery.** `/forgot` e-mails a one-hour, single-use link (only its hash is stored) and
  answers identically whether or not the address exists; using it signs out every device. Without
  `RESEND_API_KEY` the admin resets passwords instead.
- **Sessions.** Random 256-bit token in an httpOnly, SameSite=Lax (Secure in production) cookie; only
  its SHA-256 hash is stored. Passwords are bcrypt hashes. Changing or resetting a password signs
  out every other device.
- **Route protection in depth.** `src/proxy.ts` redirects cookie-less requests; every zone layout
  calls `requireZone()`; every server action re-checks the role and the ownership. Server Actions
  are same-origin only (Next.js verifies `Origin`), which covers CSRF.
- **Rate limits** on login, invite entry, sign-up, the grown-up gate and nikud; invite codes also
  lock themselves in the database.
- **Search visibility.** The sitemap lists public marketing pages, activity guides, accessibility and cookie notices. Account and classroom routes carry `X-Robots-Tag: noindex`.
- **Internal analytics only.** `ActivityLog` (logins, games, stories, missions) and a 60-second
  heartbeat for "online now". No third-party trackers or scripts.
- **Deletion.** Parents can delete the photo instantly or request photo-only / full deletion. Full
  deletion removes images, progress, pet, consents, activity and the parent account, and resets the
  roster seat with a fresh invite code. Covered by integration tests.
- **Audit log** for sensitive staff actions (roster changes, hero, invites, exports, deletions, resets).
- **Positive only.** No rankings; the class board shows one collective star total. The pet never
  gets sad or sick; a missed day simply restarts the streak.

Known limits: the rate limiter is in-memory (fine for one instance); storage is local disk behind a small interface
(`src/lib/storage.ts`) that can be swapped for S3/R2.

## Deploying to Render

**Blueprint (recommended):** Render → *New → Blueprint* → pick this repository. [`render.yaml`](render.yaml)
creates the PostgreSQL database, the web service, a 1 GB persistent disk mounted at `/var/data`, and
asks for the secret values.

**Manual:**

1. Create a PostgreSQL database.
2. Create a Web Service (Node): build `npm ci --include=dev && npm run build`, start `npm run start:prod`,
   health check `/api/health`.
3. Add a disk mounted at `/var/data` and set `STORAGE_DIR=/var/data` (needs a paid instance —
   **without a disk, uploaded photos are lost on every deploy**).
4. Set the environment variables from the table above.
5. Add the custom domain in the service settings and point DNS at Render.

### Deployment checklist

- [ ] `SESSION_SECRET` is long and random; `APP_URL` is the final `https://` origin
- [ ] `SEED_ADMIN_PASSWORD` set — then changed in *Admin → מיתוג והגדרות → הסיסמה שלי*
- [ ] Persistent disk attached and `STORAGE_DIR` points at it
- [ ] `/api/health` returns `{"status":"ok"}`
- [ ] Teacher name, school, class and hero set in the admin zone
- [ ] Real roster imported; placeholder children cleared
- [ ] Invite cards printed; one test family onboarded end to end
- [ ] The app installs from the phone ("הוסף למסך הבית")
- [ ] Google OAuth redirect URI matches `APP_URL` (if used)

### Acceptance checklist

- [x] Hebrew, RTL, mobile-first, child-friendly UI; brand "אשכול – א׳1 / ESHKOL A1" configurable
- [x] Teacher visible in the child experience; class-hero concept, changeable by the admin
- [x] Invite-only onboarding, consent recorded, photo upload, parents see only their own child
- [x] Classroom, world map (8 zones), stories library, virtual pet, 25 working games
- [x] Achievements, badges, certificates, soft streaks, no comparative ranking
- [x] Admin and teacher dashboards; analytics, live users, AI usage, privacy requests, export
- [x] Prisma migrations, idempotent seed, `.env.example`, Render blueprint, health check
- [x] Installable PWA: manifest, service worker, offline page, icons, install prompt
- [x] Route protection, role checks, upload validation, audit log, deletion flow
- [x] Tests for invite flow, permissions, child isolation, uploads, rewards, deletion

## Tests

```bash
npm test
```

63 tests. Unit tests cover the pure rules (rewards and score clamping, pet, achievements,
permissions, invite codes, tokens, upload sniffing, the child-safety filter, dates, nikud and name
masking). Integration tests run the real services against PostgreSQL: the invite flow (including
concurrent redemption), consent, parent/child isolation, personalised-story visibility, photo
storage, game rewards and missions, the pet shop, and both deletion scopes. The test database is
rebuilt from the migrations on every run.

## Status: complete / MVP / next

**Fully working:** everything in the tables and checklists above.

**MVP-level (works, intentionally simple):**
- *Avatar from photo* — the default is the built-in cartoon builder (the parent matches skin, hair,
  eyes and glasses next to the private photo). The OpenAI photo-to-cartoon pipeline is implemented
  behind `AVATAR_AI_ENABLED` and enforces the uniform-shirt prompt, but is off by default and has
  not been exercised against the live API.
- *Seasonal themes* — the mode can be switched and shows a badge; full per-holiday art sets are future work.
- *Read aloud* — uses the device's built-in Hebrew voice; quality depends on the device.
- *Video stories* — a story can carry an `https` `.mp4`/`.webm` URL; there is no upload or streaming pipeline.
- *Printables* — four built-in sheets, certificates, and published AI ideas; AI images are not generated.

**Suggested next steps:** invite e-mails; S3/R2 storage driver;
multi-class admin UI; real audio files; more games; per-holiday themes; a teacher-side content
approval queue; automated end-to-end browser tests in CI.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `No classroom found` | run `npm run db:seed` (production does it automatically on start) |
| Photos disappear after a deploy | no persistent disk, or `STORAGE_DIR` does not point at it |
| Google: `redirect_uri_mismatch` | the redirect URI in Google Cloud must equal `<APP_URL>/api/auth/callback/google` exactly |
| Google: "לא מצאנו חשבון" | first entry must go through an invite code; afterwards Google works directly |
| No install prompt | needs HTTPS and a production build; on iPhone use Safari → Share → "הוסף למסך הבית" |
| Nikud does nothing | the vocaliser is unreachable from the server, or `NIKUD_ENABLED=false`; text just stays plain |
| Forgot the admin password | set a new hash directly, or delete the user row and restart with `SEED_ADMIN_PASSWORD` set |
| Tests refuse to run | `TEST_DATABASE_URL` must name a database containing `test` |
