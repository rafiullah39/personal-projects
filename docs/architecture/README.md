# Shared architecture

NPM workspaces coordinate ten Vite frontends and a NestJS API. PostgreSQL is the durable store and Prisma owns schema migrations. Each product will have a separately named NestJS module and product-specific tables. Common authentication, file storage, validation, logging, and error handling will be added as shared services. Never use production credentials in local environment files.
