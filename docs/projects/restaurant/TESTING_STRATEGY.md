# Saffron Experience — testing strategy

Current checks: `npm run build`, `npm run test` (Jest/Supertest with PostgreSQL), and `npm run test:e2e` (Playwright desktop and mobile). Integration tests cover menu persistence, role denial, staff CRUD, gallery visibility, inquiry persistence, booking validation/capacity, guest management token, and cancellation. Browser tests cover guest/staff rendering and the full guest inquiry-booking-lookup-cancel journey. Test records are removed after each run.

Still required before release: concurrent booking load tests, complete staff CRUD browser journeys, password and session abuse cases, upload rejection cases, WCAG keyboard/screen-reader audit, reduced-motion check, image performance, failure/recovery tests, and production deployment smoke tests. Test against a disposable PostgreSQL database, never a live client database. A failed check blocks completion until the cause is fixed and the check rerun.
