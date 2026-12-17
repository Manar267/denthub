# DentHub — clickable UI prototype

Static prototype of the DentHub university dental clinic app. No build step, no server, no framework:
open `index.html` in any browser and click through all 24 screens.

## Screens

| # | File | Screen |
|---|------|--------|
| 01 | 01-landing.html | Landing |
| 02 | 02-login.html | Sign in (demo accounts) |
| 03 | 03-register.html | Register (patient / student) |
| 04 | 04-patient-dashboard.html | Patient dashboard |
| 05 | 05-patient-book.html | Book an appointment |
| 06 | 06-patient-appointments.html | My appointments |
| 07 | 07-patient-progress.html | Treatment progress |
| 08 | 08-patient-profile.html | Medical file |
| 09 | 09-patient-notifications.html | Notifications |
| 10 | 10-patient-booking-confirmed.html | Booking confirmed |
| 11 | 11-student-dashboard.html | Student dashboard |
| 12 | 12-student-cases.html | Available cases |
| 13 | 13-student-case-detail.html | Case detail |
| 14 | 14-student-assignments.html | My cases |
| 15 | 15-student-sessions.html | Log a session |
| 16 | 16-student-reports.html | Clinical reports |
| 17 | 17-student-performance.html | Rating and profile |
| 18 | 18-admin-dashboard.html | Admin dashboard |
| 19 | 19-admin-sections.html | Departments |
| 20 | 20-admin-slots.html | Available slots |
| 21 | 21-admin-cases.html | Cases |
| 22 | 22-admin-payments.html | Payments |
| 23 | 23-admin-users.html | Users and verification |
| 24 | 24-admin-notifications.html | Broadcast |

## How it works

- Arabic RTL is the default. The `English` / `العربية` button in every top bar switches the same
  screen to the other language: both languages are in the markup and a class on `<html>` shows one.
  The choice is remembered in `localStorage`.
- Every navigation is a real `<a href>` to the next `.html` file; every role has a sidebar (desktop)
  and a bottom bar (mobile), so any screen of a role is one or two clicks away.
- The floating ribbon at the bottom corner returns to `index.html`.
- Small vanilla-JS touches: filter chips on cases and users, star rating on treatment progress,
  register role switch, demo-account autofill.

## Design system

White page, `#EAF4FF` tinted surfaces, `#D6E9FF` chips, `#2E7BD6` actions, `#0E2C50` text,
`#D6F0E4` success. Rounded 16–24px, soft shadow `0 14px 34px rgba(23,72,133,.10)`, floating
translucent teeth behind every screen, tooth-shaped primary buttons. Fonts: Cairo (Arabic) and
Manrope (Latin), self-hosted in `assets/fonts`.
