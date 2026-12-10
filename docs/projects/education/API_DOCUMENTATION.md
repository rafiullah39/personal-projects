# Future Campus — API documentation

Base path: `/api/education`. All JSON request bodies are validated with a whitelist. Protected staff routes require `Authorization: Bearer <64-hex-token>` and server-side role checks. Student and guardian tokens are separate, random, expire after 12 hours, and are stored as hashes. Pagination is bounded to 50. Money values are integer minor units.

## Public routes

| Method and path | Purpose | Response/access |
|---|---|---|
| `GET /programs?q=&page=&limit=` | Active program catalog | `{ items, total, page, limit, pages }` |
| `GET /programs/:slug` | Published program detail and active session | Public |
| `GET /faculty` | Published faculty profiles | Public; omits contact credentials |
| `GET /notices` | Current published PUBLIC notices | Public; expired items omitted |
| `GET /events` | Published future events | Public |
| `POST /applications` | Submit applicant, contact, program/session, optional guardian contact | Returns `reference`, initial status, date and one-time 64-hex tracker |
| `POST /applications/status` | Body `{ reference, tracker }` | Returns verified applicant/program/status; generic 404 for invalid pair |
| `POST /contact` | Save a contact inquiry | Rate limited; database record only, no email is sent |

Applications are limited to three submissions per minute per process; status lookup is limited to eight per minute. Contact messages are limited to four per minute. These process-local limits are not distributed rate limiting.

## Administrator routes

All `/admin/*` endpoints below require an active ADMIN staff session. MANAGER accounts cannot access admission, student, family, fee, or catalog administration. An audit record is written for admission decisions, student and guardian provisioning, invoice/payment changes, course/session creation, class assignment and contact status changes.

| Method and path | Purpose |
|---|---|
| `GET /admin/applications` | Recent queue, without tracker hashes |
| `PATCH /admin/applications/:id` | Body `{ status, reason }`; `IN_REVIEW`, `ACCEPTED`, `WAITLISTED`, `REJECTED`, `WITHDRAWN`; only SUBMITTED/IN_REVIEW may transition |
| `POST /admin/applications/:id/student` | Body `{ initialPassword }`; only accepted applications; creates student and course enrollment |
| `POST /admin/sessions`, `GET /admin/sessions` | Create and list academic sessions; activating a session deactivates the previous active session |
| `POST /admin/courses`, `GET /admin/courses` | Create and list courses |
| `POST /admin/faculty`, `GET /admin/faculty` | Create/list profiles; optional linked MANAGER staff account is the teacher identity |
| `POST /admin/classes` | Assign one linked faculty profile to a course/class label |
| `POST /admin/students/:id/guardian` | Create or link a guardian account from institution-recorded guardian contact; existing account password is not changed |
| `GET /admin/students`, `PATCH /admin/students/:id` | List and activate/deactivate learner access; deactivation revokes sessions |
| `POST /admin/students/:id/invoices` | Create itemized invoice; body includes matching `studentId`, ISO `dueDate`, currency, and 1–20 `{ description, amountMinor }` lines |
| `GET /admin/invoices` | Recent invoices with payment ledger |
| `POST /admin/invoices/:id/payments` | Record verified offline payment `{ amountMinor, method, reference }`; no card data or payment gateway |
| `POST /admin/notices`, `POST /admin/events` | Create notices/events; publication is explicit |
| `GET /admin/contact`, `PATCH /admin/contact/:id` | List and triage contact records |

## Student, guardian and teacher routes

- `POST /student/auth/login` with `{ email, password }`; `GET /student/me`; `POST /student/auth/logout`. Student response is restricted to the signed-in learner’s profile, active enrollments, attendance summary, invoices/payments and appropriate notices.
- `POST /guardian/auth/login`; `GET /guardian/me`; `POST /guardian/auth/logout`. Guardian response contains only active learners explicitly linked by an administrator, their courses, fee totals and attendance counts.
- `GET /teacher/classes`; `GET /teacher/classes/:id/students?date=YYYY-MM-DD`; `POST /teacher/classes/:id/attendance` with `{ studentId, date, status }`. Access is scoped to classes assigned to the logged-in faculty account, and roster writes require an active enrollment.
- `GET /staff/auth/me` exposes the current staff id and role to render the appropriate staff workspace; `POST /staff/auth/login` and `/logout` are shared repository routes.

## Errors and limits

`400` invalid input, bad state transition, overpayment or non-enrolled attendance; `401` absent, invalid or expired session; `403` wrong role; `404` unknown opaque identifier or invalid private tracker; `409` unique/ledger conflict is translated to a safe validation response where handled; `429` rate limit; unexpected errors are sanitized. Application tracker secrets are shown once and hashed at rest. They have no email delivery/recovery integration yet.
