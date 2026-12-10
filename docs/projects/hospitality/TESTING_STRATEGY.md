# Testing Strategy — Escape the Ordinary

- Jest unit tests: date-range overlap, pricing, cancellation policy, status transitions, and sanitization.
- Supertest/PostgreSQL integration: CRUD authorization, availability, confirmed allocation, cancellations, duplicate references, capacity, transaction rollback and concurrent booking attempts.
- Playwright desktop/mobile: room discovery, availability search, guest reservation and management/cancellation, inquiry submission and staff triage, staff reservation/payment workflows, and layout checks. Axe scans cover the public page and authenticated admin console.
- Migration verification: deploy all migrations to disposable PostgreSQL and verify schema status.
- Verified API protections include ADMIN role boundaries, throttled inquiry/booking/token endpoints, hashed one-time guest codes, server-checked quote and date policy, serialized room allocation, image byte-signature and size validation, and a restricted staff upload route. Production security review still needs token-storage, privacy/retention and deployment-storage review.
