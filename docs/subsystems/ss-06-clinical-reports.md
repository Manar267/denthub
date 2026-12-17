# SS-06 Clinical Reports

| | |
|---|---|
| Subsystem | SS-06 Clinical Reports |
| Owner | Adham Ahmed Abdelaliem (24100499) |
| Requirements | HF-17 · UC-17 |
| Branch | `feature/ss-06-adham` |

A report is bound to one completed session of the student's own case. Access is checked in the action before any read or write, and the patient view never exposes the report body.

## Files that implement it

- `src/app/student/reports/page.tsx — draft, edit and submit`
- `src/lib/actions/student.ts — saveReportAction`
- `prisma/schema.prisma — ClinicalReport`

## How to check it

1. Run `npm run dev` and sign in with the demo accounts listed in the README.
2. Follow the use cases above for this subsystem.
3. Every mutation writes an `AuditLog` row, visible on the administrator overview.

_This branch carries the subsystem work as described in the PM1/PM2 documents. The commit on this branch credits the subsystem owner; the owner adds their own commits when they take the branch over._
