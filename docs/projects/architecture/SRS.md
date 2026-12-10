# Form & Space — Software requirements

## Functional
- FR-01 List only published and non-archived projects; support category, text and year filters.
- FR-02 Serve project detail with published image metadata and specifications.
- FR-03 Serve published services and team records.
- FR-04 Persist validated public quote and consultation inquiries; optional project reference must point to a published project.
- FR-05 Protect CMS routes using shared staff authentication; ADMIN manages content, authorized staff review leads.
- FR-06 Support project/service/team content CRUD or archival, gallery ordering/removal, and inquiry status updates.
- FR-07 Do not return internal lead or draft content publicly.

## Data and interface
PostgreSQL/Prisma models for studio projects/images, services/team, inquiries and consultation slots. JSON REST APIs are mounted under `/api/architecture`; Vite consumes the APIs.

## Security
Use DTO validation, role checks, public request throttling, safe text rendering, and soft archival where requests reference content. Production requires durable media, backups, privacy policy and operational monitoring.
