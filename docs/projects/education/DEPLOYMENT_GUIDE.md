# Future Campus — deployment guide

## Local development
Requires supported Node.js, npm workspaces, PostgreSQL, Chromium for Playwright. Install dependencies at the monorepo root; configure `DATABASE_URL`, `PORT`, `FRONTEND_ORIGINS` (include the education origin), `VITE_API_URL`, and institution timezone. Run Prisma migrations in order with `npx prisma migrate deploy --schema backend/prisma/schema.prisma`; generate Prisma Client; start API and education Vite app. Use `npm run dev:education` for the frontend. No sample students or admission outcomes should be inserted.

## Production preparation
Deploy the Vite build as static assets and NestJS as an HTTPS Node service; use managed PostgreSQL, least-privilege credentials, secret storage, institution-approved CORS origins, backups and tested restore drills, log redaction, health monitoring and alerting. Provision staff accounts using an administrator and deliver first-use credentials through an approved secure channel. Review student/guardian retention, consent, access, breach response and data-residency obligations before any real data is entered. Migrations are additive, reviewed, backed up and applied once during a controlled release. Do not expose private portal APIs to browser caching.

Email delivery, password recovery, SIS/ERP sync, online card payment and hosted private attachments are not configured. Fee payments in this milestone are staff-entered offline records only. The application tracker is one-time-displayed and cannot be recovered if lost. Process-local throttling is not multi-instance rate limiting; configure a shared limiter before public production use.
