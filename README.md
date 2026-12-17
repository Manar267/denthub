# DentHub

University dental healthcare coordination platform for Alamein International University.
Patients book clinic slots and follow their treatment, dental students select cases and
record sessions and reports, administrators verify identities, run the sections and slots,
assign cases and verify payments.

CSE251 Software Engineering, Faculty of Computer Science & Engineering, Academic Year 2026-2027.

## Team

| Student ID | Team member | Role | Subsystem |
|---|---|---|---|
| 24102668 | Mariam Ahmed Mansour Abdullah | Project Manager (team leader) | SS-03 Appointment Management |
| 24100540 | Haneen Wael Abdelhamed | Scrum Master | SS-04 Patient Case Management |
| 24100549 | Rodina Mahmoud Adel Ghanem | Developer | SS-01 User Management |
| 24100644 | Manar Samir Mohamed Rezk | Product Owner | SS-05 Treatment Progress |
| 24100499 | Adham Ahmed Abdelaliem | Developer | SS-06 Clinical Reports |
| 24100586 | Omar Ahmed Othman Ahmed Hassan | Developer | SS-07 Student Performance |

## Stack

- Next.js 14 (App Router) with React 18 and TypeScript
- Tailwind CSS with a small custom design system (`src/components`)
- Prisma ORM on PostgreSQL (Neon). The schema also runs on SQLite for an offline demo
- Cookie sessions signed with HMAC-SHA256, scrypt password hashing, three roles checked on the server
- No third-party auth, no UI kit: every component in `src/components` is written for this project

## How to run

```bash
npm install
cp .env.example .env.local     # then fill in DATABASE_URL and SESSION_SECRET
npx prisma migrate deploy      # or: npx prisma db push  (first run on a fresh database)
npm run db:seed                # loads the demo data
npm run dev                    # http://localhost:3000
```

Production build:

```bash
npm run build
npm run start
```

## Environment variables

| Name | Required | What it is |
|---|---|---|
| `DATABASE_URL` | yes | PostgreSQL connection string, for example the pooled Neon URL. For a local SQLite demo set `provider = "sqlite"` in `prisma/schema.prisma` and use `file:./dev.db`. |
| `SESSION_SECRET` | yes | Random string of 32+ characters used to sign the session cookie (`openssl rand -hex 32`). Changing it signs everyone out. |
| `NEXT_PUBLIC_APP_NAME` | no | Name shown in the interface, defaults to DentHub. |

`.env.local` is git-ignored. Nothing secret is committed.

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

## Data model

`User` (role, identity, verified status) with `PatientProfile` and `StudentProfile`, `Section`,
`Slot`, `Appointment`, `PatientCase`, `CaseAssignment`, `TreatmentPlan`, `TreatmentSession`,
`ClinicalReport`, `Review`, `Notification`, `Payment` and `AuditLog`.

The models follow the PM1 requirements (HF-01 to HF-24) and the PM2 service split
(SS-01 to SS-10). `docs/subsystems/` maps each subsystem to the files that implement it.

## Screenshots

`/downloads/denthub-shots/` holds one PNG per page, captured from the running application at
1440px wide, full page, against the seeded database.
