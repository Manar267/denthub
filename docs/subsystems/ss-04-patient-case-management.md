# SS-04 Patient Case Management

| | |
|---|---|
| Subsystem | SS-04 Patient Case Management |
| Owner | Haneen Wael Abdelhamed (24100540) |
| Requirements | HF-11 – HF-13 · UC-11 – UC-13 |
| Branch | `feature/ss-04-haneen` |

Selecting a case creates the assignment and flips the case to ASSIGNED in one transaction, so two students cannot take the same case. The cap of four active cases per student is enforced in the action, not only in the interface.

## Files that implement it

- `src/app/student/cases/page.tsx — browsing with section and urgency filters`
- `src/app/student/cases/[id]/page.tsx — case summary and selection`
- `src/lib/actions/student.ts — selectCaseAction`
- `src/app/admin/cases/page.tsx — review and assignment`
- `src/lib/actions/admin.ts — assignCaseAction, closeCaseAction`

## How to check it

1. Run `npm run dev` and sign in with the demo accounts listed in the README.
2. Follow the use cases above for this subsystem.
3. Every mutation writes an `AuditLog` row, visible on the administrator overview.

_This branch carries the subsystem work as described in the PM1/PM2 documents. The commit on this branch credits the subsystem owner; the owner adds their own commits when they take the branch over._
