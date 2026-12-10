# Beyond Properties — deployment guide

Node.js 20+, PostgreSQL 16+, a durable image store, HTTPS, and a backed-up database are prerequisites. Copy root `.env.example`, configure a separate real estate frontend origin and any map/media provider credentials, install dependencies, apply Prisma migrations, build, and run API and browser tests. Do not publish listings or coordinates until an agency verifies them. Detailed environment variable names, hosting steps, and rollback instructions will be added with the implementation.
