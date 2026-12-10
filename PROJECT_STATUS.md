# Project status

Updated 2026-12-10.

- GitHub repository: connected at `https://github.com/rafiullah39/personal-projects`; user chose public visibility for now. `main` is the default branch.
- Shared infrastructure: npm workspaces, PostgreSQL Docker service, NestJS, Prisma migrations, and Vite multi-page build established.
- Saffron API: database-backed public menu, inquiry, reservation creation, token-based reservation lookup/cancellation, opening-hours read, dish details, and gallery images. Booking checks lead time, 90-day window, configured local hours, half-hour slots, and 30-guest slot capacity. Session-protected category creation and dish create/edit/archive, hours updates, reservation status updates, inquiry review, and gallery upload/visibility controls are present.
- Saffron frontend: responsive guest page with original optimized hero imagery, live opening-hours display, published business contact details, menu search/detail, gallery, booking, reservation management, and inquiry forms; separate staff page for menu editing, hours, reservations, and inquiries. Staff sessions use database accounts and expiring tokens kept in page memory; administrators can create and deactivate staff accounts.
- Verification: production build, 4 Jest/Supertest checks against PostgreSQL, and 10 Playwright desktop/mobile checks pass, including menu search/detail, persisted guest booking/cancellation, staff dish CRUD, and published local-business metadata. Automated WCAG 2/2.1 A and AA checks pass on guest and staff pages. An optional menu seed was run only against local PostgreSQL.
- Saffron remains incomplete: verified business data entry, additional approved photography, configured durable image storage and backups, staff password recovery, reservation emails, shared in-memory rate limits (production distributed limits pending), more complete browser journeys, accessibility, and deployment hardening are pending. Do not mark milestones B–F complete.
- Other nine apps: directory placeholders only.

- Saffron documentation: overview, PRD, SRS, UI/UX, system architecture, database design, API, testing, deployment, and user guide now exist. Collection-wide and other product documentation remain pending.
