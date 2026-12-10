# Visual Design References — Future Campus

## Sitemap
```mermaid
flowchart TD
  H[Campus home] --> P[Programs and courses]
  H --> F[Faculty]
  H --> A[Admissions information]
  A --> Q[Application and private tracker]
  Q --> E[Student account after acceptance]
  E --> S[Student dashboard / invoices / notices]
  E --> G[Guardian-scoped view]
  T[Faculty sign-in] --> C[Assigned classes and attendance]
  AD[Administrator sign-in] --> M[Admissions / courses / fees / events]
```
## Admissions journey
```mermaid
sequenceDiagram
  participant Applicant
  participant Web as Campus app
  participant API as Education API
  participant DB as PostgreSQL
  Applicant->>Web: Submit application
  Web->>API: Validated application
  API->>DB: Store application and hashed tracking secret
  DB-->>Applicant: Private tracker reference
  API->>DB: Staff decision; accepted applicant provisions account
  DB-->>Web: Scoped student portal
```
## Architecture
```mermaid
flowchart LR
  P[Public / family app] --> EC[EducationController]
  F[Faculty portal] --> FC[Faculty controller + assigned-class scope]
  A[Admin workspace] --> AC[Administrator controller]
  EC --> ES[EducationService]
  FC --> AUTH[Role and relation guards]
  AC --> AUTH
  ES --> DB[(Prisma / PostgreSQL)]
  AUTH --> DB
```
## Data relationships
```mermaid
erDiagram
  EDUCATION_ACADEMIC_SESSION ||--o{ EDUCATION_COURSE : organizes
  EDUCATION_ACADEMIC_SESSION ||--o{ EDUCATION_APPLICATION : receives
  EDUCATION_STUDENT ||--o{ EDUCATION_ENROLLMENT : has
  EDUCATION_STUDENT ||--o{ EDUCATION_FEE_INVOICE : owes
  EDUCATION_FEE_INVOICE ||--o{ EDUCATION_FEE_LINE : itemizes
  EDUCATION_FEE_INVOICE ||--o{ EDUCATION_FEE_PAYMENT : records
  EDUCATION_CLASS ||--o{ EDUCATION_ATTENDANCE : records
  EDUCATION_STUDENT ||--o{ EDUCATION_ATTENDANCE : attends
```
## API and page references
```mermaid
sequenceDiagram
  participant U as Student / guardian browser
  participant API as Education API
  participant DB as PostgreSQL
  U->>API: authenticated request with scoped session
  API->>API: resolve student, guardian link or faculty assignment
  API->>DB: filter records to authorized relation
  DB-->>U: allowed dashboard records only
```
```text
[Campus story / programs / faculty]
[Admissions steps] [Application form]
[Private application tracker]
[Student dashboard: schedule | invoices | notices]
[Faculty dashboard: assigned classes | attendance]
```
