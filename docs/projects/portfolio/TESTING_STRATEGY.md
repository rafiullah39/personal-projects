# Personal Projects — Testing strategy

API integration tests verify validation, persistence and absence of public inquiry reads. Browser tests cover all nine cards and routes, filters, status accuracy, distinct desktop/mobile preview states, form success/error, and axe checks. Test keyboard navigation and reduced motion.

Release checks: workspace builds, Jest/Supertest suite, desktop and mobile Playwright projects, Prisma migration status, and `git diff --check`. Confirm no case study claims deployment when no verified deployment URL exists.
