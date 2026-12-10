# Database Design — Creative Universe

## Entities

- `AgencyProfile`: singleton name, positioning, contact details and publication flag.
- `AgencyService`: unique slug, title, summary, body, deliverables, sort order, active flag and SEO fields.
- `AgencyProject`: title/slug, client name (nullable), sector, challenge, approach, outcomes (verified text only), role, permission flag, featured/publication flags and SEO fields.
- `AgencyProjectImage`: project foreign key, randomized filename, verified MIME, alt text and sort order.
- `AgencyTeamMember`: name, role, bio, optional approved portrait reference, sort order and active flag.
- `AgencyArticle`: author reference/name, slug, summary, body, draft/publication timestamps and SEO fields.
- `AgencyInquiry`: contact details, subject/message, pipeline status, assigned staff ID, created/updated timestamps.
- `AgencyProjectBrief`: inquiry foreign key plus goals, selected service IDs, budget/timing ranges and optional notes.
- `AgencyConsultationSlot`: start/end timestamp, timezone, capacity, active flag; enforce valid interval and uniqueness.
- `AgencyConsultationRequest`: unique slot association, inquiry/contact reference, requested/confirmed/cancelled state.
- `AgencyAuditLog`: actor ID, action, entity type/ID, timestamp and small JSON summary.

## Relationships and constraints

Project images cascade with their project. Briefs reference inquiries. Consultation requests reference a unique slot reservation so one slot cannot be double-booked. Lead assignees reference `StaffUser` with `SetNull` on staff deletion. Unique slugs and slot keys prevent duplicates. Public query indexes cover `published`, `featured`, `sortOrder`, article publication date and inquiry `(assignedStaffId,status,createdAt)`.

## Privacy and retention

Inquiry/brief records contain personal contact and business-planning information. Limit access by assignment, never expose them through public read APIs, avoid sensitive values in audit summaries, and define deletion/retention policy before production.

## Migration strategy

Additive Prisma migration; preserve existing shared entities. Generate Prisma client and run migration status after development. Production uses `prisma migrate deploy` and a reviewed backup/restore plan.
