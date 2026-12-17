# DentHub

University dental healthcare coordination platform for Alamein International University.
Patients book clinic slots and follow their treatment, dental students select cases and record
sessions and reports, administrators verify identities, run the sections and slots, assign cases
and verify payments.

The interface is bilingual. Arabic is the default locale and renders right to left, and the
English locale is one click away from the header switch labelled العربية / English.

CSE251 Software Engineering, Faculty of Computer Science & Engineering, Academic Year 2026-2027.

## Team

| Student ID | Team member | Role | Subsystem |
|---|---|---|---|
| 24100644 | Manar Samir Mohamed Rezk | Product Owner | SS-05 Treatment Progress |
| 24102668 | Mariam Ahmed Mansour Abdullah | Project Manager (team leader) | SS-03 Appointment Management |
| 24100540 | Haneen Wael Abdelhamed | Scrum Master | SS-04 Patient Case Management |
| 24100549 | Rodina Mahmoud Adel Ghanem | Developer | SS-01 User Management |
| 24100499 | Adham Ahmed Abdelaliem | Developer | SS-06 Clinical Reports |
| 24100586 | Omar Ahmed Othman Ahmed Hassan | Developer | SS-07 Student Performance |

## Stack

- Next.js 14 (App Router) with React 18 and TypeScript
- Tailwind CSS with a small custom design system in `src/components`
- Prisma ORM on PostgreSQL (Neon in the deployed environment)
- Cookie sessions signed with HMAC-SHA256, scrypt password hashing, three roles checked on the server
- Self-hosted Inter (Latin) and Cairo (Arabic) fonts, no third-party auth and no UI kit
- Installable as a progressive web app with an offline fallback

## How to run locally

```bash
npm install
cp .env.example .env.local      # then fill in DATABASE_URL and SESSION_SECRET
npx prisma migrate deploy       # applies every committed migration
npm run db:seed                 # loads the demo data
npm run dev                     # http://localhost:3000
```

Production build:

```bash
npm run build
npm run start
```

## Environment variables

Names only. No values are committed and `.env.local` is git-ignored.

| Name | Required | What it is |
|---|---|---|
| `DATABASE_URL` | yes | PostgreSQL connection string for the application database |
| `SESSION_SECRET` | yes | Random string of 32 or more characters used to sign the session cookie (`openssl rand -hex 32`). Changing it signs everyone out |
| `NEXT_PUBLIC_APP_NAME` | no | Name shown in the interface, defaults to DentHub |

## Demo accounts

Every seeded account uses the password `denthub123`.

| Role | Email |
|---|---|
| Administrator | admin@denthub.eg |
| Patient (in treatment) | youssef.tarek@gmail.com |
| Patient (case waiting for a student) | nourhan.khaled@gmail.com |
| Patient (identity pending) | dina.ayman@gmail.com |
| Dental student (active cases) | yara.hossam@aiu.edu.eg |
| Dental student (oral surgery) | ali.ibrahim@aiu.edu.eg |

## Page map

Public

| Route | What it does |
|---|---|
| `/` | Landing page: the three roles, the patient journey, this month's top three students, the sections |
| `/login` | Sign in, with the demo accounts listed |
| `/register` | Register as a patient or a dental student (student fields include university ID and section) |
| `/dashboard` | Role-aware redirect to the portal that matches the session |

Patient (`/patient`)

| Route | What it does |
|---|---|
| `/patient` | Next appointment, treatment progress, care team, latest notifications |
| `/patient/book` | Three steps: choose a section, pick a slot, confirm the booking |
| `/patient/appointments` | Upcoming and past bookings, cancel when eligible (fewer than two cancellations, no student assigned) |
| `/patient/progress` | Treatment timeline per case, sessions, review form for completed sessions |
| `/patient/profile` | Medical profile form and identity verification status |
| `/patient/notifications` | Inbox with read and unread filters |

Dental student (`/student`)

| Route | What it does |
|---|---|
| `/student` | Active cases, open cases in the section, next clinic visit, recent reports |
| `/student/cases` | Available cases, filtered by section and urgency |
| `/student/cases/[id]` | Case summary, authorized medical information, select action |
| `/student/assignments` | Every assignment with plan progress |
| `/student/sessions` | Create a treatment plan and log a completed session |
| `/student/reports` | Draft, edit and submit clinical reports |
| `/student/performance` | Rating, reviews, ranking, clinical experience |

Administrator (`/admin`)

| Route | What it does |
|---|---|
| `/admin` | Operational overview, work queues, audit log, released funds |
| `/admin/sections` | Create sections, close and reopen them |
| `/admin/slots` | Publish slots by day, cancel a slot and notify its patients |
| `/admin/cases` | Review cases, assign a student, close a case |
| `/admin/payments` | Verification queue, commission, release funds |
| `/admin/users` | Identity verification queue, all accounts, deactivate |
| `/admin/notifications` | Broadcast to patients, students or everyone |

## What each portal demonstrates

Patient portal

- Appointment management (SS-03): section and slot browsing, booking, cancellation rules, visit history
- Identity verification (UC-04): a patient can submit a national ID and sees the review decision on the profile page
- Treatment progress (SS-05): a timeline per case, session history, and a review form that unlocks only for completed sessions
- Notifications for every state change that concerns the patient

Dental student portal

- Patient case management (SS-04): browsing open cases, selecting one, and the assignment that locks the case to one student
- Authorized medical information: the case page shows only what the assigned student may read
- Treatment progress (SS-05): creating a plan, logging a session, remaining session count
- Clinical reports (SS-06): draft, edit, submit, with private clinical notes kept out of the patient view
- Student performance (SS-07): average rating, review list, rating breakdown, monthly leaderboard, clinical profile
- Subscription state: a free trial with an expiry, and case selection blocked when it lapses (LF-21.3)

Administrator portal

- User management (SS-01): the identity verification queue with approve, reject and re-submission, plus account deactivation
- Section and slot administration: capacity, open and closed sections, publishing and cancelling slots with patient notification
- Case oversight: the unassigned queue, direct assignment to a student, closing a case with a review note
- Payments (HF-22): verification against a transfer reference, 15 percent commission, release only after the treatment plan is complete
- Audit log: every decision is written with the acting administrator
- Broadcast messaging: one notification row per recipient so read state stays per user

Cross-cutting

- Three server-checked roles, with every route guarded by `requireRole`
- Bilingual copy in one typed dictionary, `src/lib/i18n.ts`, where TypeScript enforces that both locales carry the same keys
- Locale aware formatting in `src/lib/format.ts`, including Egyptian month names, Latin digits and the ج.م currency label
- Bidi safe composition: Arabic sentences, Latin dates and identifiers are separate elements, and numbers render in their own left to right spans
- Responsive layout from 390px up: a bottom navigation bar with a drawer on phones, single column grids, and tables that scroll inside their card
- Installable PWA with a manifest, maskable icons, a service worker and an offline page

## Data model

`User` (role, identity, verified status) with `PatientProfile` and `StudentProfile`, `Section`,
`Slot`, `Appointment`, `PatientCase`, `CaseAssignment`, `TreatmentPlan`, `TreatmentSession`,
`ClinicalReport`, `Review`, `Notification`, `Payment` and `AuditLog`.

The models follow the PM1 requirements (HF-01 to HF-24) and the PM2 service split (SS-01 to SS-10).
`docs/subsystems/` maps each subsystem to the files that implement it.

## Migrations

The database is never changed with `prisma db push`. Every schema change is a committed migration
under `prisma/migrations/`, generated with:

```bash
npx prisma migrate diff --from-schema-datasource prisma/schema.prisma \
  --to-schema-datamodel prisma/schema.prisma --script \
  > prisma/migrations/<timestamp>_<name>/migration.sql
npx prisma migrate deploy
```

The deployed build runs `prisma migrate deploy && next build`, so a deployment can never start
against a schema it does not match.

`prisma/schema.prisma` is the source of truth for the database: every table, column, relation and
index in PostgreSQL is defined there, and each migration under `prisma/migrations/` is generated
from that file. Nothing in the database is created or altered by hand.

The committed history is: `init`, `arabic_clinical_copy`, `arabic_notifications`,
`arabic_rooms_reasons`, `arabic_case_symptoms`, `arabic_report_text`, `arabic_profile_free_text`.

## Progressive web app

- `src/app/manifest.ts` serves `/manifest.webmanifest` with a bilingual name, standalone display, the white and baby blue theme colours, 192 and 512 icons and a maskable 512 icon
- `scripts/icons.mjs` regenerates the whole icon set from the tooth mark used in the interface
- `public/sw.js` caches the app shell at runtime and answers a failed navigation with `public/offline.html`
- The offline page is plain HTML with inline styles, so it renders even when no JavaScript chunk is available
- Registration happens in `src/components/ServiceWorker.tsx`, mounted once in the root layout
- `theme-color`, `apple-mobile-web-app-capable`, the apple touch icon and a `viewport-fit=cover` viewport are set in `src/app/layout.tsx`

## Responsive layout

- The desktop sidebar becomes a fixed bottom bar with five slots on phones, and the fifth slot opens a sheet with every destination and the sign out action
- Stat cards and content grids collapse to one column below 640px and two columns at tablet width
- Tables sit in a horizontal scroll container with a 600px floor, and grid children carry `min-width: 0` so a wide table cannot widen the page
- Arabic headings wrap instead of overflowing, and the bottom bar respects the safe area on notched phones
- `scripts/check-mobile.mjs` walks every route at 390px and 768px, fails on any element that exceeds the viewport, and verifies the manifest, the icons, the service worker and the offline fallback

## Demo video

The submitted demo is a three minute walkthrough of the three portals, recorded twice: in Arabic
with Arabic lower thirds, and in English.

| Cut | Length | URL |
|---|---|---|
| Arabic | 2:58 | https://denthub-navy.vercel.app/video/denthub-demo-ar.mp4 |
| English | 2:52 | https://denthub-navy.vercel.app/video/denthub-demo-en.mp4 |

Both files are 1080p H.264 with AAC audio, served as `video/mp4` with byte range support so they
stream and seek in the browser. No sign-in is needed. They live in `public/video/` as
`denthub-demo-ar.mp4` and `denthub-demo-en.mp4`.

## Clickable prototype

A standalone clickable prototype of all 25 screens ships with the project and is served by the
app itself:

https://denthub-navy.vercel.app/prototype/

It is plain HTML, CSS and JavaScript with no build step, Arabic and RTL by default with an English
toggle, and it uses the same design system, fonts and copy as the application. The files live in
`public/prototype/`, the entry point is `public/prototype/index.html`, and a single screen can be
opened directly, for example `/prototype/12-student-cases.html`.

## Screenshots

Both locales, the same 24 pages, one PNG per page, captured at 1440px wide and full page from the
running application against the seeded database.

| Locale | Folder |
|---|---|
| English | `docs/screenshots/en/` |
| Arabic (right to left) | `docs/screenshots/ar/` |

File names are stable across locales, so a page can be referenced by name in either language:

| File | Page |
|---|---|
| `01-landing.png` | Landing page |
| `02-login.png` | Sign in |
| `03-register.png` | Registration |
| `04-patient-dashboard.png` | Patient dashboard |
| `05-patient-book-section.png` | Booking, step 1: choose a section |
| `06-patient-book-slots.png` | Booking, step 2: choose a slot |
| `07-patient-appointments.png` | Bookings and visit history |
| `08-patient-progress.png` | Treatment timeline |
| `09-patient-profile.png` | Medical profile and identity status |
| `10-patient-notifications.png` | Patient notifications |
| `11-student-dashboard.png` | Student dashboard |
| `12-student-cases.png` | Available cases |
| `13-student-case-detail.png` | Case detail |
| `14-student-assignments.png` | My assignments |
| `15-student-sessions.png` | Log a treatment session |
| `16-student-reports.png` | Clinical reports |
| `17-student-performance.png` | Ratings and performance |
| `18-admin-dashboard.png` | Admin overview |
| `19-admin-sections.png` | Sections |
| `20-admin-slots.png` | Appointment slots |
| `21-admin-cases.png` | Case review and assignment |
| `22-admin-payments.png` | Payment verification |
| `23-admin-users.png` | Users and identity verification |
| `24-admin-notifications.png` | Broadcast messaging |
| `25-student-notifications.png` | Student notification inbox |

Mobile captures of the responsive layout, at 390px and 768px, are in `docs/screenshots/mobile/`.

To regenerate the desktop set:

```bash
npm run build && npm run start
LOCALE=en SHOT_DIR=docs/screenshots/en node scripts/shoot.mjs
LOCALE=ar SHOT_DIR=docs/screenshots/ar node scripts/shoot.mjs
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Production server |
| `npm run db:seed` | Load the demo data |
| `node scripts/shoot.mjs` | Capture one screenshot per page, `LOCALE` and `SHOT_DIR` control the language and the destination |
| `node scripts/check-mobile.mjs` | Responsive overflow audit and PWA verification at 390px and 768px |
| `node scripts/check-offline.mjs` | Kills the server and confirms the offline page is served |
| `node scripts/icons.mjs` | Regenerate the icon set from the tooth mark |
