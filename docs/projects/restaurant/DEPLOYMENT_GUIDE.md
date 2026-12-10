# Saffron Experience — deployment guide

This product is not deployment ready. For local setup, follow the root [README](../../../README.md) and [deployment notes](../../deployment/README.md). Use Node.js 20+, PostgreSQL 16+, and Docker Compose for development. The root `.env.example` documents `DATABASE_URL`, `PORT`, `FRONTEND_ORIGIN`, `VITE_API_URL`, and `RESTAURANT_TIME_ZONE`. Never commit `.env` or staff credentials.

Apply committed migrations with `npx prisma migrate deploy --schema backend/prisma/schema.prisma`, generate the Prisma client, and run `npm run build`. Create the first admin using environment variables and `npm run admin:create -w @personal-projects/api`. Run tests against a separate database. A production host must provide HTTPS, a durable, backed-up `RESTAURANT_UPLOAD_DIR` mount or object-storage adapter for gallery files, PostgreSQL backups, distributed rate limiting, logging, and a reliable email provider for reservation messages. Verify DNS/domain, secure cookies or equivalent session handling, secrets rotation, and rollback procedures before accepting real guests.

If startup fails, check database connectivity and pending migrations. If bookings return 503, configure valid weekly hours. If the staff page cannot sign in, check the account's active state, password, and API connectivity. If images disappear after deployment, local storage was not preserved; migrate to object storage before launch.

`RESTAURANT_UPLOAD_DIR` can point to a persistent mounted directory; ensure the service can write to it and that backups include the directory and PostgreSQL together. A fresh migration application was verified locally. Do not publish the business profile until its contact details are verified by the client.
