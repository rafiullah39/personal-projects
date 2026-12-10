# Future Campus — system architecture

## Planned topology
Separate Vite app `apps/education-website`, REST module `backend/src/education`, shared NestJS app and PostgreSQL database. Prisma migrations define education-specific entities and constraints. API DTOs validate all input. Controllers remain thin; services own transactions and business rules. Shared staff authentication/StaffGuard supports administrators and managers; student sessions are separate, expiring, hashed and revocable. Parent/guardian access is linked explicitly and scoped to approved dependent records.

```mermaid
flowchart LR
  Public[Public and applicant UI] --> API[NestJS education API]
  Portal[Student guardian faculty admin portals] --> API
  API --> Guard[Authentication and policy checks]
  Guard --> Service[Education services]
  Service --> DB[(PostgreSQL and Prisma)]
  Service --> Audit[Immutable audit records]
  Service -. future .-> Mail[Email provider]
  Service -. future .-> Pay[Payment provider]
```

## Modules and data flow
Education public catalog, admissions, portal identity, student records, attendance, fees, notices/events, reports, audit. Applicant submission normalizes and validates data, creates the application and a hashed private tracker atomically. Staff decision updates application and audit event in one transaction. Payment recording checks invoice balance and inserts payment/receipt plus audit atomically. No card details are stored. Attachments are out of initial scope; later storage must be private with malware checks and signed links.

## Deployment
Frontend static hosting; API Node service; managed PostgreSQL; HTTPS; institution-specific origins; encrypted backups, least-privilege database credentials, environment secrets, logs/metrics and restore drills. Email, SIS, payment, and identity-provider integrations are adapter interfaces only until credentials/policies exist.
