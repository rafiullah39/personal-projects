# Visual Design References — Personal Projects / THE NINE

## Sitemap
```mermaid
flowchart TD
  H[Collection home] --> C[Nine product case studies]
  H --> A[Approach and design philosophy]
  H --> T[Shared technology]
  H --> I[General portfolio inquiry]
  C --> P[Project detail / interface study]
  P --> N[Previous and next product]
```
## Inquiry flow
```mermaid
sequenceDiagram
  participant Visitor
  participant Portfolio as Portfolio app
  participant API as Portfolio API
  participant DB as PostgreSQL
  Visitor->>Portfolio: Complete and submit inquiry
  Portfolio->>API: Validated name, email, subject and message
  API->>DB: Store inquiry with NEW status
  DB-->>API: Reference and received time
  API-->>Visitor: Inquiry received; follow-up email is not configured
```
## Architecture and data
```mermaid
flowchart LR
  V[Portfolio Vite app] --> PC[PortfolioController]
  PC --> PS[PortfolioService]
  PS --> DB[(PortfolioInquiry table)]
  C[Product status content] --> V
```
```mermaid
erDiagram
  PORTFOLIO_INQUIRY {
    string id PK
    string name
    string email
    string organization
    string subject
    string message
    string status
    datetime createdAt
  }
```
## API flow and page study
```mermaid
sequenceDiagram
  participant UI as Inquiry form
  participant API as POST /portfolio/inquiries
  participant DB as PostgreSQL
  UI->>API: Bounded form data
  API->>API: Validate fields and throttle request
  API->>DB: Persist inquiry
  API-->>UI: Received reference / validation or rate-limit error
```
```text
[THE NINE / nine ideas, nine distinct worlds]
[Nine case-study cards with tested/planned status]
[Design approach / shared engineering foundation]
[Honest case study with desktop-mobile interface study]
[Collection inquiry form]
```

Product case-study previews are original local UI studies, not remote screenshots or links to deployed product sites.
