# AutoVerse — Deployment guide

## Local
Use repository `.env.example`, PostgreSQL Compose service, Prisma generation/migrations, `npm run dev:api`, and `npm run dev:automotive`. Use a dedicated staff account; do not commit secrets or customer data.

## Production preparation
Configure TLS, separate frontend/API origins, secret management, database backups and restore drills, durable media storage/CDN, malware/content checks for uploads, email delivery for request acknowledgements, observability, rate-limit storage, privacy/retention and dealer-specific terms. Set verified stock, contact, price, currency and tax details. Do not enable payments or 3D until integrations/assets are approved and tested.

## Rollout
Apply reviewed Prisma migrations, verify health and smoke-test public catalog plus staff authorization, then monitor request errors and database capacity. Provide a rollback plan before schema deployment.
