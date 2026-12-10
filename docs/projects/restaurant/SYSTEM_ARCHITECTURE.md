# Saffron Experience — system architecture

```mermaid
flowchart LR
  Guest[Guest Vite app] --> API[NestJS REST API]
  Staff[Staff Vite page] --> API
  API --> Prisma[Prisma client]
  Prisma --> PG[(PostgreSQL)]
  API --> Files[Local gallery files - development]
```

The Vite guest and staff pages are separate entry points inside `apps/restaurant-website`. The NestJS API exposes public restaurant routes and guarded staff routes. Prisma models menu categories, dishes, hours, reservations, inquiries, staff users/sessions, and gallery metadata. Database migrations are committed in `backend/prisma/migrations`.

Staff passwords use salted scrypt hashes. Login creates a random bearer token; only its SHA-256 hash is persisted. Sessions expire after 12 hours and can be revoked on sign-out. Guest reservation management uses a separate random token and stored hash. The frontend does not persist staff tokens between reloads. Rate limits currently use per-process memory.

Images are validated and saved under the `RESTAURANT_UPLOAD_DIR` path (default `uploads/restaurant` in the Cloud workspace); metadata and visibility are in PostgreSQL. Production requires durable object storage, CDN/media policy, HTTPS, distributed rate limits, structured logs, backups, and secure email notifications. External integrations are not configured yet.
