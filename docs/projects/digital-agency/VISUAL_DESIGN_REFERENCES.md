# Visual Design References — Creative Universe

## Sitemap
```mermaid
flowchart TD
  H[Studio home] --> S[Services]
  H --> W[Selected work]
  W --> C[Published case study]
  H --> T[Team]
  H --> J[Journal]
  H --> I[Inquiry / project brief]
  I --> K[Consultation request]
  A[Staff sign-in] --> CMS[Profile / services / team / work / journal]
  CMS --> L[Assigned lead queue]
```
## Lead and publishing flow
```mermaid
sequenceDiagram
  participant Client
  participant Site
  participant API as Agency API
  participant DB as PostgreSQL
  Client->>Site: Submit inquiry, brief or consultation request
  Site->>API: Validated request
  API->>DB: Persist lead and reserve chosen slot if any
  API-->>Client: Request status
  Note over API,DB: Staff publication requires rights/permission controls
```
## Architecture and data
```mermaid
flowchart LR
  V[Agency public app] --> PC[DigitalAgencyController]
  CMS[Staff CMS] --> AC[AgencyAdminController]
  PC --> AS[DigitalAgencyService]
  AC --> SG[StaffGuard and publication rules]
  AS --> DB[(Agency content / leads / consultation slots)]
  SG --> DB
```
```mermaid
erDiagram
  AGENCY_PROJECT ||--o{ AGENCY_PROJECT_IMAGE : illustrates
  AGENCY_PROJECT ||--o{ AGENCY_PROJECT_SERVICE : maps
  AGENCY_SERVICE ||--o{ AGENCY_PROJECT_SERVICE : categorizes
  AGENCY_CONSULTATION_SLOT ||--o| AGENCY_CONSULTATION_REQUEST : reserves
  AGENCY_INQUIRY ||--o| AGENCY_PROJECT_BRIEF : extends
  STAFF_USER ||--o{ AGENCY_INQUIRY : assigned_to
```
## API and wireframe
```mermaid
sequenceDiagram
  participant C as Client browser
  participant API as Agency API
  participant DB as PostgreSQL
  C->>API: inquiry, project brief or open consultation id
  API->>DB: validate, persist and enforce exclusive slot
  DB-->>API: saved lead / slot conflict
  API-->>C: confirmation of request state
```
```text
[Studio statement] [Selected projects and services]
[Team / journal / about]
[Brief form / consultation times / confirmation]
[CMS: draft vs permission-approved published work]
```
