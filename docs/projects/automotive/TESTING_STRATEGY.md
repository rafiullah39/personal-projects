# AutoVerse — Testing strategy

## Unit and integration
Exercise catalog filters and publication isolation, vehicle CRUD authorization, stock/status invariants, inquiry validation and persistence, test-drive lifecycle, and rate limiting with PostgreSQL-backed API tests.

## End to end
Desktop and mobile journeys cover catalog search/filter, detail/specification and color selection, add/remove comparison, inquiry and test-drive persistence, protected staff entry, vehicle creation/edit/archive, and request status changes. Scan main public and staff views with axe; test keyboard controls and reduced motion.

## Release checks
Run `npm run build`, `npm test`, `npm run test:e2e`, Prisma migration status, and `git diff --check`. Never report a product as complete if a required journey or migration is failing.
