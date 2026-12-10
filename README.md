# Personal Projects

A collection of nine independent full-stack digital products and one portfolio, developed in a single monorepo. The intended stack is vanilla JavaScript, HTML, CSS, and Vite for frontends; NestJS, TypeScript, PostgreSQL, and Prisma for backend services; and Jest, Supertest, and Playwright for verification.

## Products

| App | Product | Status |
| --- | --- | --- |
| `restaurant-website` | Saffron Experience — restaurant | Core workflows built; launch prep open |
| `real-estate-website` | Beyond Properties — real estate | Core workflows built; launch prep open |
| `ecommerce-website` | Urban Experience — ecommerce | Core workflows built; launch prep open |
| `healthcare-website` | Health Beyond Limits — healthcare | Planned |
| `education-website` | Future Campus — education | Core workflow built; institutional setup open |
| `hotel-website` | Escape the Ordinary — hospitality | Core foundation complete; launch configuration remains |
| `digital-agency-website` | Creative Universe — agency | Core workflows built; launch prep open |
| `automotive-showroom` | AutoVerse — automotive | Core workflows built; dealer setup open |
| `architecture-studio` | Form & Space — architecture | Core workflows built; studio setup open |
| `portfolio` | Personal Projects — collection portfolio | Planned |

`apps/` contains the frontends, `backend/` the shared NestJS API, `packages/` reusable code, and `docs/` product and engineering documentation. See [PROJECT_STATUS.md](PROJECT_STATUS.md) for verified progress and [NEXT_TASK.md](NEXT_TASK.md) for the next milestone.

## Local development

1. Install Node.js 20 or newer and Docker Compose.
2. Copy `.env.example` to `.env` and set a local PostgreSQL URL. Keep this file out of Git.
3. Run `docker compose up -d postgres` and `npm install`.
4. Run `npm run prisma:generate -w @personal-projects/api` and `npm run prisma:migrate -w @personal-projects/api -- --name setup` for a fresh local database. For an existing migration history, use `npx prisma migrate deploy --schema backend/prisma/schema.prisma`.
5. Start the API with `npm run dev:api` and a frontend with its `npm run dev:<product>` command (for example, `npm run dev:hotel`) in separate terminals. Hotel admin is `/apps/hotel-website/admin.html`.

For optional local demonstration content, run `DATABASE_URL=... npm run seed:restaurant -w @personal-projects/api`. The seed is not run automatically and its menu entries must be reviewed or replaced before a client launch.

The guest site runs on port 3000 and the API on port 4000 by default. The staff page is `/admin.html`. Create an administrator using the instructions in [deployment notes](docs/deployment/README.md). `npm run build`, `npm run test`, and `npm run test:e2e` run the available checks; tests require local PostgreSQL. Saffron is still under development and is not ready for production reservations.
