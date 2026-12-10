# Project status

Updated 2026-12-10.

- GitHub repository: connected at `https://github.com/rafiullah39/personal-projects`; public by user choice, with `main` as default branch.
- Shared infrastructure: npm workspaces, PostgreSQL Docker service, NestJS, Prisma migrations, and Vite multi-page build established.
- **Saffron Experience:** local guest and staff core workflows implemented. Guests can search/filter a database-backed menu, view dish details and gallery, submit inquiries, book and manage reservations, and view published hours/contact details. Staff can manage accounts, menu, hours, gallery, reservations, inquiries, and business profile. Restaurant structured metadata appears only for a published profile. The product has original optimized imagery and reduced-motion-aware animation.
- **Saffron verification:** production build and 4 Jest/Supertest checks pass; 12 Playwright desktop/mobile checks pass, covering guest and staff journeys, automated WCAG checks, keyboard dialog control, and reduced motion. Seven migrations applied successfully to a fresh disposable PostgreSQL database. Optional demonstration dishes are stored only in the local development database.
- **Saffron launch preparation still open:** real client address/contact details and approved menu/media, durable backed-up gallery storage, distributed rate limiting, operations monitoring, and production deployment checks. No real venue or payment activity is claimed. This is a working customizable local product, not a live restaurant service.
- Beyond Properties: next product to plan and implement. Other apps remain placeholders.
- Saffron documentation: overview, PRD, SRS, UI/UX, system architecture, database design, API, testing, deployment, and user guide are in place. Collection-wide and other product documentation remain pending.
