# Form & Space — Testing strategy

API integration tests cover published-only reads, category filters, project/service/team CMS authorization, inquiry validation and persistence, status transitions, soft archive and rate limiting. Playwright desktop/mobile journeys cover project browse/details, filters, gallery controls, quote or consultation persistence and protected CMS create/update/archive. Axe scans cover public and authenticated staff views; keyboard and reduced-motion behavior are checked.

Release checks: `npm run build`, `npm test`, `npm run test:e2e`, Prisma migration status and `git diff --check`. Content remains unpublished until reviewed by the studio.
