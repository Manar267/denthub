# SS-01 User Management

| | |
|---|---|
| Subsystem | SS-01 User Management |
| Owner | Rodina Mahmoud Adel Ghanem (24100549) |
| Requirements | HF-01 – HF-04 · UC-01 – UC-04 |
| Branch | `feature/ss-01-rodina` |

Registration creates the account and its role profile in one transaction. Every protected page and server action calls requireRole, so a patient can never reach a student or admin route. Identity verification moves PENDING to VERIFIED or REJECTED and writes an audit row.

## Files that implement it

- `src/lib/password.ts — scrypt hashing and verification`
- `src/lib/session.ts — HMAC-signed session cookie (no third-party auth)`
- `src/lib/auth.ts — getCurrentUser, requireUser, requireRole, role home routing`
- `src/lib/actions/auth.ts — register, login, logout`
- `src/app/(auth)/login/page.tsx and register/page.tsx`
- `src/app/admin/users/page.tsx — identity verification queue`

## How to check it

1. Run `npm run dev` and sign in with the demo accounts listed in the README.
2. Follow the use cases above for this subsystem.
3. Every mutation writes an `AuditLog` row, visible on the administrator overview.

_This branch carries the subsystem work as described in the PM1/PM2 documents. The commit on this branch credits the subsystem owner; the owner adds their own commits when they take the branch over._
