# Changelog

## 2026-12-10

- Initialized the local `main` branch and monorepo directories.
- Added repository overview, ignore rules, and continuity files.
- Added npm workspaces, local PostgreSQL Compose configuration, NestJS skeleton, and preliminary Prisma restaurant models.
- Added Saffron's responsive visual foundation and a restaurant implementation brief.
- Added and applied the initial PostgreSQL migration.
- Added database-backed menu and reservation APIs with validation and capacity checks.
- Connected Saffron menu search and reservation form to the API.
- Added PostgreSQL integration tests for reservation persistence and conflict handling.
- Added restaurant opening-hours checks in a configurable timezone.
- Added staff-protected menu, hours, reservation, and inquiry endpoints and a separate staff workspace.
- Added token-based guest reservation lookup and cancellation without exposing the staff API.
- Added contact inquiries and matching database migrations.
- Added Playwright desktop/mobile browser checks; all 4 API/unit and 2 browser checks pass.
- Replaced shared staff token with account login, role checks, expiring sessions, sign-out, and an admin bootstrap command.
- Added dish detail API and dialog, real gallery upload/storage and visibility controls, and public gallery rendering.
- Added desktop/mobile end-to-end coverage for persisted inquiry, booking, lookup, and cancellation.
- Added basic request throttling and staff category/dish lists with usable selection and visibility controls.
- Added the ten-document Saffron product and engineering documentation package.
- Added administrator-only staff account creation/deactivation and last-admin protection.
- Replaced the CSS plate illustration with an optimized original food image and added guest opening-hours display.
- Added staff-managed restaurant profile with draft/published contact details and public display only after publication.
- Added an optional PostgreSQL demonstration menu seed and guest category filtering; browser tests now cover menu search and dish details.
- Added staff dish editing and archival with database history preserved.
- Added concurrent booking capacity coverage and automated desktop/mobile WCAG checks; adjusted text contrast to pass.
- Added staff-created reservations, configurable gallery storage path, and published Restaurant structured metadata.
- Added staff menu browser journeys on desktop/mobile and restrained GSAP motion that preserves text contrast.
- Verified all seven restaurant migrations against a fresh disposable database.
- Added keyboard/reduced-motion checks; all 12 desktop/mobile browser tests pass.
- Created Beyond Properties documentation, PostgreSQL models/migration, and a distinct responsive storefront with clearly labeled illustrative imagery.
- Added active property search/detail and agent APIs with filtering, pagination, validation, and draft isolation.
- Added database-backed inquiry and viewing requests with validation, rate limits, frontend forms, and integration checks; all 7 API tests and the monorepo build pass.
- Added Beyond desktop/mobile Playwright journeys for search, inquiry, and viewing persistence; all 14 monorepo browser checks pass.
- Added persisted visitor favorites using hashed browser keys, API validation, isolation tests, and desktop/mobile reload checks.
- Added a protected Beyond agent workspace, explicit staff-to-agent linking, scoped property creation/editing, and inquiry/viewing status management; verified with API and browser coverage.
- Added property image upload with signature/size/alt validation, scoped staff access, published-only image delivery, and gallery rendering in public listing cards/details.
- Documented current Beyond visitor, agent, admin, and deployment workflows; full build and 10 API tests pass, along with 16 desktop/mobile browser checks.
