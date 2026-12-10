# Future Campus — testing strategy

## Verified automated checks

- Jest/Supertest with PostgreSQL verifies catalog visibility, application validation, one-time tracker hashing and status isolation, ADMIN/MANAGER separation, audited decision, student creation and enrollment, separate student and guardian login/session/logout, guardian record scoping, assigned-faculty access, enrollment-checked attendance, invoice totals, overpayment rejection, partial payment and receipt, duplicate payment-reference rejection, contact-inbox authorization/status, and pagination bounds.
- Playwright desktop and mobile verifies course detail and application, private status lookup, admin admission decision/student/guardian creation, invoicing and offline payment entry, teacher account/faculty/class setup, attendance marking, student and guardian portal records, contact inquiry persistence, and horizontal overflow.
- Repository-wide Jest and browser tests are rerun after integrations. No actual learner, admission result, fee schedule, or faculty record is seeded; browser records are temporary and removed after each run.

## Still needed

A dedicated axe/WCAG pass on the education public, guardian/student and staff interfaces; keyboard-only and reduced-motion journeys; a distinct error/retry and revoked-session journey; multi-student guardian scope test; concurrency test for simultaneous fee payments; migration test from a fresh empty database; load and performance checks; security review for applicable child-data and retention rules; responsive browser coverage across additional viewport sizes. Automated coverage is not a substitute for institution privacy/safeguarding review.
