# Visual Design References — Health Beyond Limits

## Patient journey
```mermaid
flowchart LR
  V[Browse verified clinic information] --> D[Choose clinician]
  D --> T[See open future times and zone]
  T --> L[Sign in or register]
  L --> R[Request appointment]
  R --> Q[Requested, not yet confirmed]
  Q --> C[Staff confirmation]
  C --> H[Patient's private appointment history]
```

The sitemap, system architecture, entity relationships, API sequence and responsive wireframe are documented in `UI_UX_SPECIFICATION.md`, `SYSTEM_ARCHITECTURE.md`, `DATABASE_DESIGN.md` and `API_DOCUMENTATION.md`. The design deliberately uses abstract garden illustration; it does not invent clinician photos or medical claims.
