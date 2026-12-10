# Visual Design References — Escape the Ordinary

## Sitemap
```mermaid
flowchart TD
  H[Hotel home] --> R[Rooms and stay dates]
  R --> D[Room details and gallery]
  R --> B[Reservation request]
  B --> C[Booking code / manage stay]
  H --> I[Guest inquiry]
  S[Staff sign-in] --> Q[Reservations and occupancy]
  S --> M[Room types / inventory / rates / gallery]
  S --> P[Offline payment notes]
```
## Guest booking flow
```mermaid
sequenceDiagram
  participant G as Guest
  participant UI as Hotel site
  participant API as Hospitality API
  participant DB as PostgreSQL
  G->>UI: Search nights and guest count
  UI->>API: Search and rate quote
  API->>DB: Read room inventory and rate periods
  G->>UI: Select an available room
  UI->>API: Submit guest and dates
  API->>DB: Serializable allocation transaction
  DB-->>G: Reservation request and one-time booking code
```
## Architecture
```mermaid
flowchart LR
  G[Guest app] --> HC[HospitalityController]
  S[Staff workspace] --> AC[HospitalityAdminController]
  HC --> HS[HospitalityService]
  AC --> SG[StaffGuard]
  HS --> TX[Rate quote and allocation transaction]
  TX --> DB[(Hotel inventory / reservations)]
  SG --> DB
```
## Data relationships
```mermaid
erDiagram
  HOTEL_ROOM_TYPE ||--o{ HOTEL_ROOM : inventories
  HOTEL_ROOM_TYPE ||--o{ HOTEL_ROOM_IMAGE : illustrates
  HOTEL_ROOM_TYPE ||--o{ HOTEL_RATE_PERIOD : prices
  HOTEL_RESERVATION ||--o{ HOTEL_RESERVATION_ROOM : allocates
  HOTEL_ROOM ||--o{ HOTEL_RESERVATION_ROOM : assigned
  HOTEL_RESERVATION ||--o{ HOTEL_PAYMENT_RECORD : notes
  HOTEL_RESERVATION ||--o{ HOTEL_AUDIT_LOG : tracks
```
## API and page study
```mermaid
sequenceDiagram
  participant UI as Guest search
  participant API as Quote and reservation API
  participant DB as PostgreSQL
  UI->>API: dates, party size and room choice
  API->>DB: verify rates and atomically allocate inventory
  DB-->>API: reservation or unavailable-room conflict
  API-->>UI: request state, reference and booking-management code
```
```text
[Quiet destination story] [Original landscape artwork]
[Dates / guests / room search]
[Room cards: real inventory and quoted seasonal rate]
[Room detail gallery] [Guest reservation request]
[Staff desk: occupancy / bookings / inquiries]
```
