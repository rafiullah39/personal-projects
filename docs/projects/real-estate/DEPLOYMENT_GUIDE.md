# Beyond Properties — deployment guide

Node.js 20+, PostgreSQL 16+, a durable image store, HTTPS, and a backed-up database are prerequisites. Copy root `.env.example`, configure a separate real estate frontend origin and any map/media provider credentials, install dependencies, apply Prisma migrations, build, and run API and browser tests. Do not publish listings or coordinates until an agency verifies them. Detailed environment variable names, hosting steps, and rollback instructions will be added with the implementation.

## Current runtime configuration

The API listens on `PORT` (default 4000), connects through `DATABASE_URL`, and allows frontend origins from the comma-separated `FRONTEND_ORIGINS`. Set `REALESTATE_UPLOAD_DIR` to a writable durable mounted directory (default `uploads/real-estate`). The Prisma migration history includes the real estate schema and staff-to-agent link; apply it with `npm run prisma:migrate -w @personal-projects/api` during development and `prisma migrate deploy` in deployment. Keep upload storage backed up with the database; move to object storage before running multiple API replicas. Store secrets outside source control, use HTTPS, configure backups and monitoring, and rotate any leaked credentials. Run the build, API integration suite, and Playwright desktop/mobile suite before publishing a release.
