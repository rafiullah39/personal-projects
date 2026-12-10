# Local development and deployment preparation

Use Node.js 20 or later. Copy `.env.example` to `.env`, replace the sample database password for non-local deployments, run `docker compose up -d postgres`, `npm install`, `npm run prisma:generate -w @personal-projects/api`, then start `npm run dev:api` and `npm run dev:restaurant` in separate terminals. The initial database migration is committed. Run `npm run prisma:migrate -w @personal-projects/api -- --name <migration_name>` when the schema changes. Production deployment is not yet ready: authentication, abuse controls, verified business hours, and full tests are still required.


For staff access, generate a unique token of at least 32 random characters and set `RESTAURANT_STAFF_TOKEN` in the root `.env`. The API loads this file at startup. The staff page is `/admin.html` and keeps the entered token only in memory. Never use the placeholder from `.env.example` or expose the token in frontend build variables. Set `RESTAURANT_TIME_ZONE` to the restaurant's IANA timezone before configuring opening hours. Days use 0=Sunday through 6=Saturday; hours use 24-hour `HH:mm` local time.
