# Testing Strategy — Creative Universe

## Unit tests

Cover DTO validation, slug normalization, content publication filters, role/assignment policy, inquiry status transitions, SEO canonical generation and slot interval validation.

## PostgreSQL integration tests

Verify published-only queries, CRUD/audit persistence, assigned MANAGER access, ADMIN assignment, anonymous intake, duplicate slot protection under concurrent requests, media signature/size validation, project permission requirements and transaction rollback.

## Playwright acceptance journeys

1. Browse service detail and submit a project brief; verify persisted inquiry/brief.
2. Request an available consultation slot; race a second request and verify conflict.
3. Sign in as staff, assign inquiry, update status and verify DB.
4. Create a draft article/project, verify hidden publicly, publish and verify metadata.
5. Exercise navigation, gallery, forms, mobile layouts, keyboard and reduced motion.

Run desktop and mobile projects separately because shared API throttling is IP-based in the local test server. Add axe scans for public pages and admin workflows. Security checks cover staff role boundaries, assignment scoping, rate limits, injection-safe rendering and upload content validation.
