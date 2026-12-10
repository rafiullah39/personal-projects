# Testing and Quality Plan

Run product API integration checks against PostgreSQL for persistence, validation, authorization, conflict/race behavior and state transitions. Run Playwright desktop and mobile journeys for meaningful user tasks; include axe scans, keyboard focus and reduced-motion assertions where relevant. Builds and Prisma migration status must pass before a milestone is called verified. Use synthetic test records and clean them after checks.

Priorities: booking/inventory transaction conflicts; patient/staff scope; unpublished content visibility; no duplicate submissions; inquiry/contact persistence; admin CRUD; image-signature checks; responsive layouts; error/empty/loading states. Track issues as blockers; a passing build alone does not prove functional completion. Production review should add dependency/security scanning, load/performance checks, backup restore and smoke tests.
