# System Architecture — Health Beyond Limits

## Frontend
Independent Vite application with public clinic directory, appointment request, patient account/dashboard and protected staff workspaces. One API client handles validation errors and session credentials; no patient information is persisted in browser storage.

## Backend modules
NestJS `HealthcareModule`: public directory, patient authentication/session, appointment scheduling, patient history, staff scheduling/actions, clinic administration and inquiry handling. DTO validation is mandatory. Existing StaffGuard protects staff APIs; explicit doctor/receptionist assignment plus a separate PatientGuard scopes private requests. No audit event module is implemented yet.

## Data flow and security
Public listings select published fields. A patient request joins the current patient and slot in the server transaction; slot conflicts produce 409. Staff identity, role and doctor mapping are server-derived, never accepted from client payload. Store password/session hashes only; apply throttles to login, account creation and requests; avoid PHI in logs.

## Integrations and operations
No external integrations assumed. Email/SMS, calendar, identity provider and durable media remain optional deployment configuration. Run migrations before release, use HTTPS, managed secrets, encrypted backups, least-privilege DB roles and reviewed retention procedures.

```mermaid
flowchart LR
  V[Public and patient Vite app] --> HC[Public healthcare API]
  S[Staff Vite workspace] --> SC[Staff, doctor and admin APIs]
  HC --> HS[Healthcare service]
  SC --> SG[StaffGuard + assigned scope]
  HC --> PG[PatientGuard + owner scope]
  HS --> DB[(PostgreSQL via Prisma)]
  SG --> DB
  PG --> DB
```
