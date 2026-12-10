# Personal Projects

A collection of nine independent full-stack digital products and one portfolio, developed in a single monorepo. The intended stack is vanilla JavaScript, HTML, CSS, and Vite for frontends; NestJS, TypeScript, PostgreSQL, and Prisma for backend services; and Jest, Supertest, and Playwright for verification.

## Products

| App | Product | Status |
| --- | --- | --- |
| `restaurant-website` | Saffron Experience — restaurant | Core workflows built; launch prep open |
| `real-estate-website` | Beyond Properties — real estate | Core workflows built; launch prep open |
| `ecommerce-website` | Urban Experience — ecommerce | Core workflows built; launch prep open |
| `healthcare-website` | Health Beyond Limits — healthcare | Core appointment workflows implemented; clinic launch setup open |
| `education-website` | Future Campus — education | Core workflow built; institutional setup open |
| `hotel-website` | Escape the Ordinary — hospitality | Core foundation complete; launch configuration remains |
| `digital-agency-website` | Creative Universe — agency | Core workflows built; launch prep open |
| `automotive-showroom` | AutoVerse — automotive | Core workflows built; dealer setup open |
| `architecture-studio` | Form & Space — architecture | Core workflows built; studio setup open |
| `portfolio` | Personal Projects — collection portfolio | Core collection and inquiry flow implemented; production release setup open |

`apps/` contains the frontends, `backend/` the shared NestJS API, `packages/` reusable code, and `docs/` product and engineering documentation. See [PROJECT_STATUS.md](PROJECT_STATUS.md) for verified progress and [NEXT_TASK.md](NEXT_TASK.md) for the next milestone.

## Interactive UI previews

For visual review without a running API, `packages/demo-preview/` builds ten static concept sites with fictional sample content and original generated images. Run `npm run build:demo`, then serve a directory under `packages/demo-preview/dist/`. Search, filters, details, saved items, the sample bag/comparison, and request forms work in the browser; requests are stored only in local storage. They do not create real orders, reservations, appointments, applications, or inquiries. See [preview documentation](packages/demo-preview/README.md).

## Local development

1. Install Node.js 20 or newer and Docker Compose.
2. Copy `.env.example` to `.env` and set a local PostgreSQL URL. Keep this file out of Git.
3. Run `docker compose up -d postgres` and `npm install`.
4. Run `npm run prisma:generate -w @personal-projects/api` and `npm run prisma:migrate -w @personal-projects/api -- --name setup` for a fresh local database. For an existing migration history, use `npx prisma migrate deploy --schema backend/prisma/schema.prisma`.
5. Start the API with `npm run dev:api` and a frontend with its `npm run dev:<product>` command (for example, `npm run dev:hotel`, `npm run dev:healthcare`, or `npm run dev:portfolio`) in separate terminals. Staff workspaces use each app's `/admin.html` page where present.

For optional local demonstration content, run `DATABASE_URL=... npm run seed:restaurant -w @personal-projects/api`. The seed is not run automatically and its menu entries must be reviewed or replaced before a client launch.

The API uses port 4000 by default; each Vite app has its own development port. Create an administrator using the instructions in [deployment notes](docs/deployment/README.md). `npm run build`, `npm run test`, and `npm run test:e2e` run available checks; API and browser suites require local PostgreSQL. These are local product cores, not production deployments. Real business content, policy, durable storage, credentials and external providers remain to be configured per product.
