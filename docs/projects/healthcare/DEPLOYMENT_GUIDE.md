# Deployment Guide — Health Beyond Limits

Local prerequisites: supported Node.js, npm, Docker Compose and PostgreSQL. Install with `npm install`; configure a local `DATABASE_URL`; start database via `docker compose up -d`; apply `npm run prisma:migrate -w @personal-projects/api`; generate Prisma; run API and app workspace scripts.

Use `.env.example` as a variable-name reference only. Set strong unique session/admin secrets outside Git; configure `FRONTEND_ORIGINS` for exact HTTPS origins and `PORT` for the API. Never place credentials in Vite variables or browser bundles. Build with `npm run build`; deploy migrations as a controlled release step, then verify `/api/health`.

Production requires HTTPS, managed secrets, least-privilege PostgreSQL, encrypted tested backups, request limits, monitoring with sensitive-field redaction, privacy notice/consent review, retention policy, incident response and security review. Email/SMS or media storage are not configured by default. Do not launch with real patient data until legal and operational controls are reviewed.

Patient sessions are currently bearer tokens held in page memory; after reload, a patient signs in again. Production review should consider an `HttpOnly`, `Secure`, `SameSite` cookie-backed session with CSRF protections and define account recovery before real clinic use.

Troubleshoot failed migrations by checking DB availability and migration status; do not reset a production database. Check exact CORS origins and API URL when browser requests fail.
