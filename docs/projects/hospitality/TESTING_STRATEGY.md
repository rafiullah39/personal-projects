# Testing Strategy — Escape the Ordinary

- Jest unit tests: date-range overlap, pricing, cancellation policy, status transitions, and sanitization.
- Supertest/PostgreSQL integration: CRUD authorization, availability, confirmed allocation, cancellations, duplicate references, capacity, transaction rollback and concurrent booking attempts.
- Playwright desktop/mobile: room discovery, availability search, guest reservation and management/cancellation, staff workflows, empty/error states, keyboard and layout checks.
- Migration verification: deploy all migrations to disposable PostgreSQL and verify schema status.
- Run accessible-name/axe checks, security review of token storage and staff guards, and cross-project regression suites before milestone closure.
