# Monorepo Structure

```text
apps/                         Ten standalone Vite applications
backend/                      NestJS API, Prisma schema/migrations, tests
packages/                     Reserved for truly shared browser-safe modules
docs/projects/<slug>/          Ten documents per product
docs/architecture|api|...      Collection engineering documentation
docs/docx/                     Nine generated project handbooks
e2e/                           Playwright browser workflows
AGENTS.md                      Workspace development rules
PROJECT_STATUS.md              Verified implementation snapshot
NEXT_TASK.md                   Current ordered work
DECISIONS.md                   Technical and product decisions
BLOCKERS.md                    External launch dependencies / known gaps
CHANGELOG.md                   Milestone history
```

Apps are named by product identity and business area; shared API code is domain-grouped. Cross-app packages belong in `packages/` only when they are genuinely reusable and do not collapse the products into a common visual template. Generated output, dependencies, secrets, local databases, test artifacts and customer content are ignored by Git.
