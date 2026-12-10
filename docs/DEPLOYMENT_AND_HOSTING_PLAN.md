# Deployment and Hosting Plan

Each Vite application can be built to static assets; the NestJS API and PostgreSQL are deployed separately. Configure per-app API URLs, exact CORS origins, environment-specific credentials, HTTPS, managed database backups, migrations and health checks. Product media must use durable backed-up object storage or a persistent volume; local uploads are development-only.

No hosting provider, public domain, payment processor, email/SMS provider or production credentials are currently claimed as configured. Release runbooks must specify rollback, migration safety, secrets rotation, monitoring, backup restore and privacy/terms approval for the individual operator. Keep demo configuration and synthetic test content separate from production.
