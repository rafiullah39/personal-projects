# Product Requirements — Escape the Ordinary

## Users and goals

- Travelers explore room types, galleries, offers, amenities and destination information; search dates and guests; request and manage reservations; and cancel a confirmed stay until the day before the property-local check-in date.
- Hospitality administrators manage room types, capacity, physical inventory, nightly rates, seasonal pricing, offers, gallery content, reservations, and occupancy reporting.
- Staff need reliable availability and a clear reservation status trail.

## Functional scope

1. Public home, rooms index, room detail/gallery, published offers, services, destination storytelling, and published contact details.
2. Date and guest search with server-derived availability and price breakdown.
3. Reservation creation, unique reference, confirmation after transactional inventory allocation, token-based guest lookup/cancellation. Registered guest accounts are a later milestone.
4. Staff login through the shared session service; ADMIN-only configuration and reservation management.
5. CRUD and publication/availability management for room types, physical rooms, rate periods, offers, service content and verified room photography uploads and guest inquiry triage; reservation review/status; staff-recorded offline payments; occupancy report.
6. Validation, throttling, empty/loading/error/success states, responsive behavior, audit history.

## Non-goals for this foundation

Live payment capture, channel-manager/SIS integrations, real hotel identity or inventory, and automatic email delivery require property/provider credentials. 3D exploration is an enhancement after core booking reliability.

## Acceptance criteria

- Overlapping confirmed stays cannot exceed available physical rooms, including concurrent requests.
- Checkout and reservation responses disclose actual status, dates, price, policy, and reference from persisted records.
- Cancellations release allocated inventory only when allowed by status/policy.
- Online cancellation closes at the start of the property-local check-in date; staff contact is needed after that point. Payment collection is not configured, so the policy defines no deposit or refund terms.
- Admin APIs enforce role boundaries and preserve an audit trail for material changes.
