# Visual Design References — Urban Experience

## Sitemap
```mermaid
flowchart TD
  H[Storefront] --> C[Catalog search / category / price]
  C --> P[Product detail and stock]
  P --> B[Persistent bag]
  B --> O[Checkout / unpaid order]
  O --> R[Order reference]
  A[Admin sign-in] --> M[Category and product management]
  M --> I[Inventory, images and order workflow]
```
## Checkout and inventory flow
```mermaid
sequenceDiagram
  participant U as Shopper
  participant UI as Storefront
  participant API as Store API
  participant DB as PostgreSQL
  U->>UI: Add available products to bag
  UI->>API: Update persisted cart
  U->>UI: Checkout
  UI->>API: Cart id + validated delivery details
  API->>DB: Atomic stock check, reserve and snapshot unpaid order
  DB-->>API: Order reference or stock conflict
  API-->>UI: Stored order with UNPAID state
```
## Architecture
```mermaid
flowchart LR
  S[Shopper app] --> PC[StoreController]
  A[Admin workspace] --> AC[StoreAdminController]
  PC --> SV[StoreService]
  AC --> SG[StaffGuard]
  SV --> TX[Serializable inventory transaction]
  TX --> DB[(Prisma / PostgreSQL)]
```
## Data relationships
```mermaid
erDiagram
  STORE_CATEGORY ||--o{ STORE_PRODUCT : groups
  STORE_PRODUCT ||--o{ STORE_PRODUCT_IMAGE : illustrates
  STORE_CART ||--o{ STORE_CART_ITEM : contains
  STORE_PRODUCT ||--o{ STORE_CART_ITEM : priced_from
  STORE_ORDER ||--o{ STORE_ORDER_ITEM : snapshots
  STORE_PRODUCT ||--o{ STORE_ORDER_ITEM : sold_as
```
## API flow
```mermaid
sequenceDiagram
  participant UI as Checkout
  participant API as POST /store/checkout
  participant DB as PostgreSQL
  UI->>API: cart id and submitted order details
  API->>DB: serializable stock reservation + order snapshot
  DB-->>API: success or unavailable stock
  API-->>UI: unpaid order reference or conflict
```
## Page study
```text
[Object-led editorial hero] [New forms]
[Catalog filters] [Product grid]
[Product detail / gallery / stock]
[Side bag → checkout details → unpaid confirmation]
[Admin: categories / catalog / inventory / orders]
```
