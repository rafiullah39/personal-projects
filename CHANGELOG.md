# Changelog

## 2026-12-11

- Added ten standalone interactive UI previews with clearly fictional product data and original generated imagery. Nine product-specific contact sheets supply six distinct card images each; the portfolio uses imagery from the collection. Search, category filters, detail views, saved items, local bag/comparison, and browser-only request flows are interactive without the shared API.
- Verified each preview in Chrome at desktop and mobile widths: visible images load, detail and saved states work, empty search and form confirmation appear, the ecommerce bag and automotive comparison work, and no page errors or horizontal overflow occur. The production API and database remain separate and are not represented as live in these previews.

## 2026-12-10

- Built the Health Beyond Limits scheduling foundation: patient accounts, hashed sessions, scoped appointment history, transactional slot claiming/rescheduling, role-separated staff/receptionist/doctor access, clinic directory CRUD, responsive public and admin apps, and ten product docs. API, build, desktop/mobile browser and axe checks pass for the covered workflows. Production healthcare launch remains blocked on verified clinic and privacy/security setup.

- Began the Personal Projects portfolio: authored nine honest case studies and interface studies, created its ten-document product package, and added a PostgreSQL-backed inquiry endpoint with throttling. Desktop browser journeys and inquiry persistence pass; contrast/accessibility cleanup and mobile verification remain open.
- Completed the portfolio's contrast cleanup and accessible link names; all desktop/mobile portfolio journeys and axe checks pass for the collection and case study.
- Added the 13 collection-wide engineering documents and generated the nine specified DOCX project handbooks from each product's current Markdown documentation.
- Added visual design references to all product documentation and DOCX handbooks, corrected the architecture data diagram to match Prisma, and completed repository verification: 24 API tests, 26 desktop and 26 mobile browser journeys, all 24 migrations up to date, and production builds pass.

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
- Added authenticated photo alt-text editing, cover ordering, and removal; browser journeys verify photo upload and public delivery plus visitor viewing request and staff confirmation on desktop/mobile.
- Added Urban Experience retail documentation, PostgreSQL catalog/cart/order models, and an initial migration.
- Built Urban Experience catalog browsing, persistent hashed-token carts, stock-aware checkout, and unpaid order recording with atomic inventory reservations.
- Added administrator-only catalog, category, inventory, and order endpoints; cancellation of unpaid orders restores inventory.
- Added original editorial hero art and desktop/mobile shop checkout browser coverage; three store API integration checks pass, including competing inventory reservations.
- Added administrator product image upload/removal, signature checks, public image delivery, and catalog card rendering; updated the storefront to avoid promising shipping terms before the merchant sets its policy.
- Added Future Campus education project documentation, schema/migrations and a distinct responsive program discovery and admission experience.
- Added private hashed application tracking, admin application decisions, approved-application student creation, independent student/guardian sessions and relationship-scoped family data.
- Added tuition invoices and transaction-safe offline payment ledger, enrollment-linked class attendance, faculty assignments, public notices/events and protected contact-inquiry triage.
- Added desktop/mobile browser coverage through applicant tracking, staff acceptance, student/guardian access, fee entry and instructor attendance; integration checks cover role boundaries, fee invariants and private record access.
- Verified Future Campus: education API integration suite (4), full API suite (17), both browser viewport suites (20 total), workspace production builds, Prisma migration status, and whitespace checks pass. Fixed the E2E setup to wait for the exact class and faculty options before submitting, and made a shared-database admin assertion depend on active admin count.

- Escape the Ordinary checkpoint: built and verified room search, seasonal pricing, serializable allocation, customer token management/cancellation, admin room/rate/offer/service/profile tools, manual payment records, and occupancy reports; 18 API checks and the 24 existing desktop/mobile journeys pass, with migration status clean.

- Escape the Ordinary checkpoint: added moderated guest inquiries and staff triage, verified room image uploads with accessible alt text and image delivery, and desktop/mobile axe coverage for public and admin pages. Corrected low contrast and landmark issues. 19 API checks, 26 browser checks, workspace builds and 17 database migrations are verified.

- Escape the Ordinary core implementation checkpoint is complete for the token-based guest model: rate-checked bookings, date policy, inquiry triage, verified image uploads, staff reservation/occupancy/payment-note workflows and moderation are documented and tested. Public and admin axe scans pass; production property content, storage, privacy terms, email and provider payment configuration are explicit launch blockers.
- Creative Universe: added agency product and engineering documentation, PostgreSQL schema and migration, public services/case studies/team/articles, inquiry and project brief intake, consultation scheduling, permission-gated publishing, image galleries, and an authenticated staff CMS with scoped lead management. Added desktop/mobile journeys and accessibility names for dynamic CMS controls; verified production builds, 20 API tests, 15 desktop and 15 mobile browser tests, 18 applied migrations, and clean diff whitespace. Production approved content, durable media storage, email/CRM/calendar integrations, and deployment review remain launch setup items.
- AutoVerse: added automotive product docs, Prisma models/migration, searchable published inventory, vehicle detail/specification/color views, accessible galleries and comparison, persistent test-drive/inquiry requests, and an ADMIN-protected dealership console for inventory and request workflows. Original 2D showroom illustration is used where approved media or licensed 3D assets are unavailable. Verified workspace builds, 21 API tests, 17 desktop and 17 mobile browser journeys (including axe scans), 19 applied migrations, and clean diff whitespace. Real dealer content, approved images/model assets, durable media storage, CRM/email and production deployment remain setup items.
- Form & Space: added architecture product docs, PostgreSQL models and migrations, editorial portfolio and project/category filters, accessible image galleries and graphic fallbacks, project details, service/team CMS, persisted quote and consultation inquiries, exclusive consultation-slot booking and protected studio administration. No fictional commissions are seeded and no unlicensed 3D viewer is shown. Verified workspace builds, 22 API tests, 19 desktop and 19 mobile journeys (including axe checks), 21 applied migrations and clean diff whitespace. Verified studio content, licensed media, durable storage, privacy terms, production email and deployment remain setup items.
