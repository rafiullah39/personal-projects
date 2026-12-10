# Visual Design References — Beyond Properties

## Sitemap
```mermaid
flowchart TD
  H[Property home] --> L[Search and filters]
  L --> D[Property detail and gallery]
  D --> F[Visitor favorites]
  D --> I[Inquiry / viewing request]
  A[Agent sign-in] --> W[Scoped listings and lead queue]
  W --> E[Create/edit listing and images]
  X[Administrator] --> P[Agent profiles]
```
## Buyer inquiry flow
```mermaid
sequenceDiagram
  participant V as Visitor
  participant UI as Property site
  participant API as Real-estate API
  participant DB as PostgreSQL
  V->>UI: Filter and open a property
  UI->>API: Search published listing
  API->>DB: Select public fields and ordered photos
  DB-->>UI: Property details
  V->>UI: Submit inquiry or viewing request
  UI->>API: Validated lead request
  API->>DB: Persist request
  DB-->>V: Request reference and state
```
## Architecture
```mermaid
flowchart LR
  V[Visitor Vite app] --> RC[RealEstateController]
  A[Agent workspace] --> AC[RealEstateAdminController]
  RC --> S[RealEstateService]
  AC --> SG[StaffGuard / agent scope]
  S --> DB[(Prisma / PostgreSQL)]
  SG --> DB
  DB --> IMG[Validated property media]
```
## Data relationships
```mermaid
erDiagram
  STAFF_USER ||--o| AGENT_PROFILE : represents
  AGENT_PROFILE ||--o{ PROPERTY : manages
  PROPERTY ||--o{ PROPERTY_IMAGE : displays
  PROPERTY ||--o{ PROPERTY_INQUIRY : receives
  PROPERTY ||--o{ VIEWING_APPOINTMENT : schedules
  PROPERTY ||--o{ PROPERTY_FAVORITE : saved_by
```
## API flow
```mermaid
sequenceDiagram
  participant UI as Agent workspace
  participant API as Protected listing API
  participant DB as PostgreSQL
  UI->>API: Bearer staff session + listing changes
  API->>API: resolve staff and owned-agent scope
  API->>DB: validate and persist listing/media metadata
  DB-->>API: saved listing
  API-->>UI: updated record or scope error
```
## Page study
```text
[Property journal / search controls]
[Feature story / selected listing]
[Results grid: photo, price, area, location]
[Detail: gallery / specifications / inquiry]
[Agent workspace: listings | requests | image order]
```
