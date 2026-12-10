# Local development and deployment preparation

Use Node.js 20 or later. Copy `.env.example` to `.env`, replace the sample database password for non-local deployments, run `docker compose up -d postgres`, `npm install`, `npm run prisma:generate -w @personal-projects/api`, then start `npm run dev:api` and `npm run dev:restaurant` in separate terminals. The database schema is preliminary; migrations and production deployment are not yet ready. Do not deploy or accept real reservations until persistence, security, and tests pass.
