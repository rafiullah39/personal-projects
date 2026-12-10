# Visual Design References — Saffron Experience

These original diagrams describe the current documented/local core. They are flow references, not deployment claims.

## Sitemap
```mermaid
flowchart TD
  H[Restaurant home] --> M[Menu and categories]
  M --> D[Dish detail]
  H --> G[Gallery and hours]
  H --> R[Reservation request]
  R --> L[Reservation lookup / cancellation]
  H --> C[Guest inquiry]
  S[Staff sign-in] --> A[Menu / reservation / inquiry workspace]
  A --> P[Hours, gallery and profile]
```
## Guest booking flow
```mermaid
sequenceDiagram
  participant G as Guest
  participant W as Restaurant site
  participant API as Restaurant API
  participant DB as PostgreSQL
  G->>W: Choose date, time and party size
  W->>API: Validate hours and capacity
  API->>DB: Transactionally reserve capacity
  DB-->>API: Pending reservation
  API-->>W: Confirmation code / request state
  W-->>G: Show saved reservation and management steps
```
## Architecture
```mermaid
flowchart LR
  G[Guest Vite app] --> RC[RestaurantController]
  S[Staff Vite app] --> AC[Restaurant admin controllers]
  RC --> RS[RestaurantService]
  AC --> SG[StaffGuard]
  RS --> P[Prisma transaction]
  SG --> P
  P --> DB[(Dish / Reservation / Profile / Gallery)]
```
## Data relationships
```mermaid
erDiagram
  MENU_CATEGORY ||--o{ DISH : categorizes
  STAFF_USER ||--o{ STAFF_SESSION : authenticates
```
Opening hours, restaurant profile, gallery images and reservations are modeled as separate records in the current schema; no foreign-key edge is asserted between them.
## API flow
```mermaid
sequenceDiagram
  participant UI as Guest form
  participant API as POST /restaurant/reservations
  participant DB as PostgreSQL
  UI->>API: validated contact, party and time
  API->>API: check configured opening window
  API->>DB: transactionally check and reserve capacity
  DB-->>API: saved record or conflict
  API-->>UI: reservation status or actionable error
```
## Page study
```text
[Editorial restaurant identity] [Seasonal original food visual]
[Opening hours / location] [Reserve a table]
[Menu categories] [Dish cards → details]
[Gallery] [Reservation lookup] [General inquiry]
```
