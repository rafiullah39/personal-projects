# Visual Design References — Form & Space

## Sitemap
```mermaid
flowchart TD
  H[Studio home] --> W[Published project archive]
  W --> P[Project story / materials / image gallery]
  H --> S[Services]
  H --> T[Studio team]
  H --> C[Quote / general inquiry]
  C --> A[Available consultation openings]
  A --> R[Consultation request]
  M[Admin sign-in] --> CMS[Projects / imagery / services / team]
  M --> Q[Inquiry and consultation queue]
```
## Consultation flow
```mermaid
sequenceDiagram
  participant Client
  participant Site as Form & Space
  participant API as Architecture API
  participant DB as PostgreSQL
  Client->>Site: Select open consultation time
  Site->>API: Submit contact and slot id
  API->>DB: Transactionally reserve opening and create inquiry
  DB-->>API: Saved consultation or conflict
  API-->>Client: Request confirmation or refreshed availability
```
## Architecture and data
```mermaid
flowchart LR
  V[Public architecture app] --> PC[ArchitectureController]
  CMS[Studio CMS] --> AC[ArchitectureAdminController]
  PC --> AS[ArchitectureService]
  AC --> SG[StaffGuard]
  AS --> DB[(Projects / images / services / team / inquiries)]
  SG --> DB
```
```mermaid
erDiagram
  ARCHITECTURE_PROJECT ||--o{ ARCHITECTURE_IMAGE : illustrates
  ARCHITECTURE_PROJECT ||--o{ ARCHITECTURE_INQUIRY : reference_optional
  ARCHITECTURE_CONSULTATION_SLOT ||--o| ARCHITECTURE_INQUIRY : reserves
```
Architecture services and projects are managed as separate records and have no direct relation in the current database schema.
## API and wireframe
```mermaid
sequenceDiagram
  participant UI as Project / inquiry page
  participant API as Architecture API
  participant DB as PostgreSQL
  UI->>API: Search published project or submit inquiry
  API->>DB: Filter public fields or reserve a consultation slot
  DB-->>API: Public results / saved lead / conflict
  API-->>UI: Rendered details or explicit request state
```
```text
[Architecture editorial] [Original geometric fallback]
[Project archive: type / year / search]
[Project story / materials / gallery]
[Services / team]
[Quote inquiry / consultation openings]
```
