# Local development and deployment preparation

Use Node.js 20 or later. Copy `.env.example` to `.env`, replace the sample database password for non-local deployments, run `docker compose up -d postgres`, `npm install`, `npm run prisma:generate -w @personal-projects/api`, then start `npm run dev:api` and `npm run dev:restaurant` in separate terminals. The initial database migration is committed. Run `npm run prisma:migrate -w @personal-projects/api -- --name <migration_name>` when the schema changes. Production deployment is not yet ready: authentication, abuse controls, verified business hours, and full tests are still required.


To create the first staff administrator, set `DATABASE_URL`, `ADMIN_EMAIL`, and a unique `ADMIN_PASSWORD` of at least 14 characters in your shell, then run `npm run admin:create -w @personal-projects/api`. Do not put the password in a committed file. The staff page is `/admin.html`; it signs in with email and password, keeps the session token only in memory, and supports sign-out. Set `RESTAURANT_TIME_ZONE` to the restaurant's IANA timezone before configuring opening hours. Days use 0=Sunday through 6=Saturday; hours use 24-hour `HH:mm` local time.


Gallery uploads use local disk at `RESTAURANT_UPLOAD_DIR` (default `uploads/restaurant`); this directory is ignored by Git. Mount a persistent, backed-up path or implement object storage before deployment. Image uploads accept PNG, JPEG, and WebP up to 5 MB.
