# System Architecture — Creative Universe

```mermaid
flowchart LR
  Browser -->|public read / lead submit| AgencyAPI[NestJS Agency Module]
  Browser -->|staff session| AgencyAdmin[Protected CMS and Lead API]
  AgencyAPI --> PostgreSQL
  AgencyAdmin --> PostgreSQL
  AgencyAdmin --> LocalMedia[HOTEL-independent agency media path]
  AgencyAdmin --> Audit[Agency audit records]
```

## Frontend

`apps/digital-agency-website` is a Vite app with public routes and an admin entry. Keep content rendering data-driven; escape all text, never render stored HTML directly. Separate public and admin modules and share existing design tokens only where useful.

## Backend module

`AgencyModule` contains public/admin controllers, service logic, DTOs and media handling. Register it in `AppModule`; use the existing `PrismaService`, `StaffGuard`, shared role metadata and `ThrottlerGuard`.

## Data flow and permissions

Public GETs query only published rows. Public lead forms validate and persist, returning a non-sensitive reference. Admin operations require an active staff session. ADMIN can manage all content and assign any lead; MANAGER can read/update only leads assigned to their staff ID. Audit entries record actor, action, entity and timestamp without copying private message bodies.

## Storage and integrations

PostgreSQL is authoritative for content, leads, slots and audit. Media initially follows the repo's signature-checked local upload conventions under a dedicated agency directory, with metadata in PostgreSQL. Production requires durable backed-up storage. Email, CRM, Google Calendar, payments and analytics are optional adapters and remain disabled until credentials/consent are configured.

## Deployment

Build the Vite workspace and NestJS API, apply the additive Prisma migration, configure exact frontend origins, HTTPS, secrets, database backups, upload volume, monitoring, throttling and privacy retention before public launch.
