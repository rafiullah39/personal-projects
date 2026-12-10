# AutoVerse — Software requirements

## Functional requirements
- FR-01 Public catalog returns only published vehicle listings and supports validated filters and pagination.
- FR-02 Vehicle detail returns public specifications, gallery metadata, available color options and inventory status.
- FR-03 Visitors can compare multiple vehicles in a client-side comparison tray; it is not a reservation.
- FR-04 Inquiry and test-drive requests are validated, rate limited and persisted.
- FR-05 Staff access uses the shared bearer-token authentication and role guards.
- FR-06 Authorized staff can create/update/archive vehicles, manage inventory, list requests and change request statuses.
- FR-07 Public errors do not disclose internal records or staff data.

## Data requirements
Vehicle has a unique slug, make/model/year, category, descriptive copy, price/currency, specifications, color options, gallery metadata, publication state and inventory state/count. Requests reference an optional vehicle and retain customer name/email/phone/message and status.

## Interfaces
REST JSON under `/api/automotive`; Vite front-end consumes the API. PostgreSQL through Prisma. Staff authorization via the existing `StaffGuard`.

## Security and operations
Validate DTOs, constrain staff mutations, rate limit public intake, use parameterized Prisma operations, avoid credentials in source, and configure backups and durable media before production.
