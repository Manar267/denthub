# SS-03 Appointment Management

| | |
|---|---|
| Subsystem | SS-03 Appointment Management |
| Owner | Mariam Ahmed Mansour Abdullah (24102668) |
| Requirements | HF-07 – HF-10 · UC-07 – UC-10 |
| Branch | `feature/ss-03-mariam` |

Booking runs in one transaction: the appointment is created, the slot counter moves, and a confirmation notification is written. Cancellation is refused when two bookings were already cancelled or a student is assigned, which is the LF-09.4 rule.

## Files that implement it

- `src/app/admin/sections/page.tsx — create and close sections`
- `src/app/admin/slots/page.tsx — publish and cancel slots`
- `src/app/patient/book/page.tsx — section, slot, confirm`
- `src/app/patient/appointments/page.tsx — view and cancel`
- `src/lib/actions/patient.ts — bookAppointmentAction, cancelAppointmentAction`
- `src/lib/actions/admin.ts — createSlotAction, cancelSlotAction`

## How to check it

1. Run `npm run dev` and sign in with the demo accounts listed in the README.
2. Follow the use cases above for this subsystem.
3. Every mutation writes an `AuditLog` row, visible on the administrator overview.

_This branch carries the subsystem work as described in the PM1/PM2 documents. The commit on this branch credits the subsystem owner; the owner adds their own commits when they take the branch over._
