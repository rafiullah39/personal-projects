# Deployment Guide — Creative Universe

## Prerequisites

Node 20+, PostgreSQL, configured `DATABASE_URL`, staff bootstrap access, API/frontend origins and a durable agency media volume.

## Local development

From repo root install dependencies, apply Prisma development migrations, start the API and `npm run dev:agency` in separate terminals. Keep real credentials in ignored environment files; `.env.example` contains placeholders only.

## Build and release

Generate Prisma client, run API/build checks and acceptance journeys, apply committed migrations using `prisma migrate deploy`, then deploy the API and Vite static assets. Configure HTTPS, exact CORS origins, backups, monitoring, log redaction and upload backups.

## Environment and integrations

Configure `AGENCY_UPLOAD_DIR`, database URL, API origin and allowed frontend origins. Email/CRM/calendar/payment/analytics credentials are intentionally absent until an operator chooses and authorizes providers.

## Troubleshooting

- 401/403: verify active staff session, role and lead assignment.
- 409 slot conflict: refresh availability and choose another future opening.
- Missing image: verify metadata points to an existing mounted media file and restore from backup if needed.
- Public item missing: confirm publication state and canonical slug.

Before launch, establish privacy/retention terms and verify every client permission and public performance claim.
