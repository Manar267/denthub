# SS-07 Student Performance

| | |
|---|---|
| Subsystem | SS-07 Student Performance |
| Owner | Omar Ahmed Othman Ahmed Hassan (24100586) |
| Requirements | HF-18 – HF-20 · UC-18 – UC-20 |
| Branch | `feature/ss-07-omar` |

A review is accepted only for a completed session of the reviewer's own case and only once per session. The student's rating sum and count are updated in the same transaction, and the leaderboard ranks by average rating then completed sessions.

## Files that implement it

- `src/app/student/performance/page.tsx — rating, reviews, ranking, profile`
- `src/lib/actions/patient.ts — submitReviewAction`
- `src/app/page.tsx — public top three leaderboard`
- `prisma/schema.prisma — Review, StudentProfile aggregates`

## How to check it

1. Run `npm run dev` and sign in with the demo accounts listed in the README.
2. Follow the use cases above for this subsystem.
3. Every mutation writes an `AuditLog` row, visible on the administrator overview.

_This branch carries the subsystem work as described in the PM1/PM2 documents. The commit on this branch credits the subsystem owner; the owner adds their own commits when they take the branch over._
