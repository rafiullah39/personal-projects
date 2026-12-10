# Software Requirements — Creative Universe

## System overview and roles

NestJS API with PostgreSQL persistence and a Vite frontend. The public site is anonymous; the shared staff session system protects CMS and lead operations.

- **Anonymous visitor:** read published content, submit inquiry/brief and request an open consultation slot.
- **ADMIN:** full content, staff assignment, SEO and lead management.
- **MANAGER:** view and update assigned leads; manage approved content according to endpoint policy.

## Functional requirements

- **AG-FR-01:** list and detail routes expose only published services, projects and articles.
- **AG-FR-02:** admins create/update/archive services and associated details.
- **AG-FR-03:** admins manage case studies, ordered gallery media and publication state; public records include only verified/permissioned content.
- **AG-FR-04:** team profiles and articles support draft/publication state and ordering/date metadata.
- **AG-FR-05:** inquiry submissions validate name, email, subject and message and persist as `NEW`.
- **AG-FR-06:** project briefs persist requested services, budget/timing notes and inquiry linkage without accepting executable markup.
- **AG-FR-07:** staff assign leads and move them through `NEW`, `IN_REVIEW`, `CONTACTED`, `QUALIFIED`, `CLOSED_WON`, `CLOSED_LOST`.
- **AG-FR-08:** consultation requests can only use active future slots and cannot overbook a slot.
- **AG-FR-09:** each editable public entity supports SEO title/description and canonical slug; only published records are indexed.
- **AG-FR-10:** material CMS and lead changes write an audit event.

## Non-functional requirements

- **AG-NFR-01 Security:** protected routes require a valid shared staff session and role authorization.
- **AG-NFR-02 Privacy:** collect only contact/brief information necessary for follow-up; retention duration needs operator policy before launch.
- **AG-NFR-03 Accessibility:** semantic structure, keyboard operation, visible focus, useful error announcements and reduced-motion support.
- **AG-NFR-04 Performance:** defer decorative motion and load below-fold galleries only when needed.
- **AG-NFR-05 Reliability:** transactionally reserve consultation slots and persist leads before acknowledging success.
- **AG-NFR-06 SEO:** stable canonical paths, metadata and sitemap from published content only.

## Constraints, assumptions and dependencies

Shared NestJS, Prisma, PostgreSQL, staff sessions and local development conventions are used. Email, CRM, calendar services, client media, third-party testimonials and analytics are not assumed to exist. Production requires HTTPS, secrets, durable storage and an approved privacy/retention policy.

## Validation and error behavior

Reject invalid email, too-short/too-long fields, unknown service IDs, non-future/invalid slot dates, duplicate slot booking and invalid slugs. Return structured 400 validation errors, 401 for missing/expired session, 403 for role/scope violations, 404 for missing or unpublished public entities, and 409 for slot conflicts.
