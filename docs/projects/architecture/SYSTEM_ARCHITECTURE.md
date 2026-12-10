# Form & Space — System architecture

```mermaid
flowchart LR
  Guest[Visitor] --> Web[Vite editorial portfolio]
  Staff[Studio staff] --> Web
  Web --> API[NestJS architecture API]
  API --> Guard[Shared staff authentication and roles]
  API --> DB[Prisma]
  DB --> PG[(PostgreSQL)]
  Web -. configured approved media .-> Storage[Production media storage]
```

Public reads expose published portfolio content only. Public requests are validated and throttled. Staff management passes shared auth/role guards. The database stores project content and image references; production media storage is configured separately. No 3D service is wired until approved assets exist.
