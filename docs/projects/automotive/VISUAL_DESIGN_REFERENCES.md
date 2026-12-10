# Visual Design References — AutoVerse

## Sitemap
```mermaid
flowchart TD
  H[Showroom home] --> C[Inventory / search / filters]
  C --> V[Vehicle detail / specifications]
  V --> G[Gallery / color selection]
  V --> X[Compare tray]
  V --> I[Inquiry / test-drive request]
  D[Dealer sign-in] --> M[Inventory and image workspace]
  D --> Q[Customer inquiry and test-drive queue]
```
## Shopper flow
```mermaid
sequenceDiagram
  participant Shopper
  participant UI as AutoVerse
  participant API as Automotive API
  participant DB as PostgreSQL
  Shopper->>UI: Search, filter, compare vehicles
  UI->>API: Published inventory request
  API->>DB: Select live catalog and media metadata
  Shopper->>UI: Submit inquiry or preferred test-drive time
  UI->>API: Validated request
  API->>DB: Persist customer request
  API-->>Shopper: Request received, pending dealer follow-up
```
## Architecture and data
```mermaid
flowchart LR
  V[Showroom Vite app] --> PC[AutomotiveController]
  D[Dealer workspace] --> AC[AutomotiveAdminController]
  PC --> AS[AutomotiveService]
  AC --> SG[StaffGuard]
  AS --> DB[(Vehicle / inquiry / test-drive records)]
  SG --> DB
```
```mermaid
erDiagram
  AUTOMOTIVE_VEHICLE ||--o{ AUTOMOTIVE_VEHICLE_IMAGE : illustrates
  AUTOMOTIVE_VEHICLE ||--o{ AUTOMOTIVE_INQUIRY : receives
  AUTOMOTIVE_VEHICLE ||--o{ AUTOMOTIVE_TEST_DRIVE : requested_for
```
## API and page study
```mermaid
sequenceDiagram
  participant UI as Vehicle request form
  participant API as Automotive API
  participant DB as PostgreSQL
  UI->>API: vehicle id and validated customer preference
  API->>DB: verify published vehicle and save request
  DB-->>API: saved inquiry or unavailable vehicle
  API-->>UI: reference and clear pending status
```
```text
[Showroom editorial hero] [Original vehicle artwork]
[Search / body / price / availability filters]
[Vehicle cards] [Compare tray]
[Specifications / gallery / paint selection]
[Inquiry or test-drive request]
```
