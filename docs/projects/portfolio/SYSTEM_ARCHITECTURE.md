# Personal Projects — System architecture

```mermaid
flowchart LR
  Visitor[Portfolio visitor] --> Web[Vite portfolio]
  Web --> Catalog[Verified portfolio content module]
  Web --> API[NestJS portfolio inquiry API]
  API --> Validate[Validation and request throttling]
  Validate --> Prisma[Prisma]
  Prisma --> DB[(PostgreSQL)]
```

Project cards and case studies use versioned source data that records truthful development/deployment state. Inquiry form writes are validated and rate limited; internal lead records are not public. External email delivery and CMS are not configured.
