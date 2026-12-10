# Master Technical Architecture

## Runtime components
- Independent Vite applications under `apps/`, implemented with HTML, CSS and vanilla JavaScript.
- Shared NestJS TypeScript API under `backend/`; product domains have separate controllers/services/DTOs and Prisma models.
- PostgreSQL 16, Prisma Client and ordered SQL migrations.
- Jest/Supertest API integration checks and Playwright/axe browser checks.

## Request path
Browser app → JSON API over configured `VITE_API_URL` → NestJS global validation/rate limiting and domain service → Prisma transaction/query → PostgreSQL. Private endpoints resolve hashed bearer sessions server-side and filter data by patient, staff role or assigned domain identity.

## Deployment shape
Deploy each front end as a static application and the API as a separately configured service. Set exact CORS origins, database URL, upload paths and provider variables per environment. TLS, durable media, backups and secrets management are production requirements. Third-party payment, email, SMS and calendar services remain unconfigured unless a product-specific status explicitly says otherwise.

```mermaid
flowchart LR
  A[Product Vite apps] -->|HTTPS JSON| N[NestJS API]
  N --> D[(PostgreSQL / Prisma)]
  N --> U[Local dev uploads]
  N -. optional, unconfigured .-> E[Email / payment / calendar providers]
  Q[Jest + Playwright] --> A
  Q --> N
```
