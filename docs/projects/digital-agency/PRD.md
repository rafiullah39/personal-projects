# Product Requirements — Creative Universe

## Vision and goals

Build an experimental, editorial agency experience that makes the service offering legible, demonstrates work with permission, and turns a visitor's project intent into a lead the team can follow up on.

## Personas and journeys

1. **Prospective client:** scans services → explores a service detail or permitted case study → submits a contact/project brief → receives a submission reference.
2. **Consultation seeker:** chooses an available date/time slot and sends contact details → receives a request confirmation; staff confirm it separately.
3. **Reader:** browses published articles → follows internal links to relevant service details.
4. **Lead manager:** signs in → reviews the inquiry queue → assigns a lead to a staff member → records status changes.
5. **Content administrator:** creates/edits services, projects, team profiles and articles → previews SEO data → publishes or unpublishes.

## Functional requirements

- Public pages: home, services index/detail, portfolio, case-study detail with project gallery, team, articles index/detail, contact/project brief and consultation request.
- CMS: CRUD services/projects/team/articles; explicit publish state; SEO title, description, canonical path and social image reference; audit material edits.
- Lead intake: validated inquiry and project brief; optional budget/timing/service interests; lead pipeline statuses and assignment.
- Consultation requests use persisted slots, prevent double booking, and are marked requested until staff confirm.
- Testimonials are omitted unless the record has explicit permission and verified attribution; no sample testimonials or performance claims are seeded.
- No online payments, automated email, CRM sync, calendar-provider sync or external analytics without configured credentials and consent policy.

## MVP and future enhancements

**MVP:** responsive marketing pages, real CRUD and persistence, inquiry/brief intake, lead pipeline and assignment, consultation slot requests, articles and SEO metadata.

**Future:** authenticated client portal, calendar integration, email delivery, consented analytics, remote object storage, advanced 3D assets and editorial previews.

## Non-functional requirements

Accessible keyboard flows, reduced-motion support, server validation, role checks, request throttling, no unescaped CMS HTML, durable production media storage, clear empty/error states and responsive layouts.

## Acceptance criteria

- A public inquiry and project brief are persisted and visible to authorized staff.
- Two requests cannot reserve the same consultation slot.
- Staff can assign an inquiry, transition its status and see a persisted audit trail.
- Only published services/projects/articles appear publicly; draft SEO metadata stays private.
- Staff APIs reject unauthenticated access and enforce ADMIN/MANAGER scope.
- No client names, testimonials, campaign results or images are invented or seeded.
