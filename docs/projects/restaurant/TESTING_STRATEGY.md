# Saffron Experience — testing strategy

Current checks: `npm run build`, `npm run test` (Jest/Supertest with PostgreSQL), and `npm run test:e2e` (Playwright desktop and mobile, including axe-core automated WCAG checks). Integration tests cover menu persistence, role denial, staff CRUD, gallery visibility, inquiry persistence, booking validation, sequential and concurrent capacity, guest management token, and cancellation. Browser tests create and clean a real database dish, then cover menu search, category filtering, dish details, guest/staff rendering, the full inquiry-booking-lookup-cancel journey, staff dish create/edit/archive, and published local-business metadata. Test records are removed after each run.

Still required before release: concurrent booking load tests, complete staff CRUD browser journeys, password and session abuse cases, upload rejection cases, WCAG keyboard/screen-reader audit, reduced-motion check, image performance, failure/recovery tests, and production deployment smoke tests. Test against a disposable PostgreSQL database, never a live client database. A failed check blocks completion until the cause is fixed and the check rerun.

## Latest verification

All seven migrations applied to a fresh disposable PostgreSQL database, with four key tables confirmed. Twelve desktop/mobile Playwright checks pass, including guest/staff journeys, automated WCAG checks, dish dialog keyboard control, and reduced-motion behavior. Full production smoke tests require a deployment environment and verified business data.
