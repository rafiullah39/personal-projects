# Database Strategy

PostgreSQL is the shared persistence engine. Prisma schema and migration history are authoritative. Product data models use domain prefixes; migrations are additive and reviewed before deployment. Production uses managed backups and tested restore procedures; local development uses Compose and synthetic fixtures.

Use foreign keys, unique constraints, indexes that match query scope, transactions for inventory/appointment/booking conflicts, and soft archive where history must remain. Keep sensitive fields minimal. Store password hashes and hashed session tokens, not credentials or raw reusable tokens. Do not seed realistic customer, learner, patient, property, vehicle or client records into production. Retention, deletion and backups require product- and jurisdiction-specific review.
