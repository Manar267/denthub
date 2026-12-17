# SS-05 Treatment Progress

| | |
|---|---|
| Subsystem | SS-05 Treatment Progress |
| Owner | Manar Samir Mohamed Rezk (24100644) |
| Requirements | HF-14 – HF-16 · UC-14 – UC-16 |
| Branch | `feature/ss-05-manar` |

Completing a session increments the student's completed counter, notifies the patient, and closes the plan, the case and the assignment when the last planned session is recorded. Clinical notes are never selected into the patient view (LF-15.2).

## Files that implement it

- `src/app/student/sessions/page.tsx — plan creation and session logging`
- `src/lib/actions/student.ts — createPlanAction, logSessionAction`
- `src/app/patient/progress/page.tsx — patient timeline`
- `prisma/schema.prisma — TreatmentPlan, TreatmentSession`

## How to check it

1. Run `npm run dev` and sign in with the demo accounts listed in the README.
2. Follow the use cases above for this subsystem.
3. Every mutation writes an `AuditLog` row, visible on the administrator overview.

_This branch carries the subsystem work as described in the PM1/PM2 documents. The commit on this branch credits the subsystem owner; the owner adds their own commits when they take the branch over._
