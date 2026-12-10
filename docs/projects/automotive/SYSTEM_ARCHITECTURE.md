# AutoVerse — System architecture

```mermaid
flowchart LR
  Visitor[Shopper browser] --> Web[Vite showroom]
  Staff[Staff browser] --> Web
  Web --> API[NestJS REST API]
  API --> Auth[Shared staff auth and role guard]
  API --> Prisma[Prisma ORM]
  Prisma --> DB[(PostgreSQL)]
  Web -. approved media URL .-> Media[Configured image storage]
```

Public catalog reads published inventory only. Staff routes apply the existing staff guard. Public inquiry and test-drive writes pass validation and throttling before persistence. Comparison is a visitor-side convenience and never holds stock. Vehicle inventory status remains server managed. External CRM, email, payments, and model-viewer integrations are future adapters, not implied capabilities.
