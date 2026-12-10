# Master Project Plan

## Scope
One Git monorepo contains nine independent business applications plus the Personal Projects portfolio. Each product has its own front end, product identity, domain workflows and ten-document product package under `docs/projects/`. NestJS and PostgreSQL/Prisma provide a shared API and database while domain modules remain separated.

## Delivery order
Shared architecture → backend foundation → Restaurant → Real Estate → Ecommerce → Healthcare → Education → Hospitality → Digital Agency → Automotive → Architecture → central Portfolio → final integration and deployment preparation.

## Status snapshot (2026-12-10)
Eight business applications had core workflows implemented before Healthcare work began. Healthcare now has the first scheduling/portal implementation and passing focused checks, but still requires broader workflow verification and verified clinic setup. The portfolio core is implemented and desktop journeys pass; contrast cleanup and mobile verification remain. No product has a public deployment configured. See `PROJECT_STATUS.md`, `NEXT_TASK.md` and `BLOCKERS.md` for current evidence and open work.

## Completion standard
Do not call an application complete until product-specific requirements, persisted workflows, authorization, API/browser tests at desktop and mobile, accessibility checks, docs, migration state and launch configuration are reviewed. Distinguish a tested local core from a production launch. No fictional real business content or live provider activity is implied.

```mermaid
flowchart LR
  I[Shared infrastructure] --> B[Backend foundation]
  B --> P[Product applications in dependency order]
  P --> T[API and browser verification]
  T --> D[Documentation and continuity]
  D --> F[Collection integration and deployment review]
```
