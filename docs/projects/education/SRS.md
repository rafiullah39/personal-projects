# Future Campus — software requirements specification

## System and roles
Vite public/portal frontend; NestJS JSON API; PostgreSQL/Prisma. Anonymous applicant, authenticated student/guardian, faculty, admissions, finance, administrator. Staff roles reuse the shared staff session for ADMIN/MANAGER; domain-specific capabilities are checked server-side and records are scoped by relationship. Student and guardian identities are separate from staff accounts.

## Functional requirements
- FC-PUB-01 list active programs/courses with session and eligibility information.
- FC-ADM-01 validate and persist an application; issue a high-entropy tracking secret and persist only its hash.
- FC-ADM-02 permit private status lookup with tracking secret; disclose no matching record on invalid credentials.
- FC-ADM-03 permit authorized staff to review/decide and audit the transition.
- FC-STU-01 create student account only from institutional onboarding; authenticate with hashed password and expiring revocable session.
- FC-STU-02 expose only the signed-in student's enrollment, attendance and fee ledger.
- FC-FAC-01 assign faculty to classes and scope attendance changes to those assignments.
- FC-FEE-01 issue invoice lines and record currency amounts as integer minor units; reject overpayment and duplicate payment reference.
- FC-NOT-01 publish notices/events to public or selected cohorts; enforce audience visibility.
- FC-AUD-01 append actor, timestamp, entity, action and safe before/after summary for sensitive changes.
- FC-ADMIN-01 manage programs, sessions, staff assignments and report filters.

## Quality requirements and constraints
- NFR-SEC-01 all protected APIs authenticate and authorize at the server.
- NFR-SEC-02 minimize learner PII; applicant tracking secrets are hashed; no public student listing.
- NFR-DATA-01 database constraints and transactions preserve enrollment and financial consistency.
- NFR-A11Y-01 semantic HTML, keyboard access, visible focus, labels and reduced motion.
- NFR-RESP-01 layouts usable from 360 px through desktop.
- NFR-OPS-01 migrations are forward-only and production data is backed up before migration.

Validation includes email/phone bounds, required application fields, valid session/course IDs, controlled status transitions, ISO currency amounts, date-of-birth bounds if collected, and safe HTML-free text. Errors: 400 invalid input/transition; 401 missing/expired session; 403 wrong role/scope; 404 unknown opaque resource; 409 duplicate/enrollment/ledger conflict; 429 throttled; 500 sanitized unexpected failure. Assumptions: institution supplies real policies, sessions, fees, and retention rules. Dependencies: PostgreSQL, email delivery and optional payment provider are not configured in MVP.
