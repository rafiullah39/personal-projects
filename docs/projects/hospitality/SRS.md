# Software Requirements — Escape the Ordinary

## Functional requirements

- Search accepts valid check-in/check-out dates and guest count, rejects invalid ranges and capacity overflow, and returns room types with available unit count and rate breakdown.
- Booking persists guest contact, room type, date range, guest count, quoted amount/currency, reference, status, and inventory allocation.
- Unique booking references and private management credentials are generated securely; only credential hashes are persisted.
- Admin CRUD manages room types, physical rooms, seasonal date-range prices, offers, services, profile/contact details, and verified image uploads. Guest inquiries are persisted for staff triage.
- Admin users list/filter bookings, update allowed statuses, record payment state without asserting capture, and view occupancy totals.
- All writes validate input and use transaction boundaries around inventory and audit changes.
- Staff can record offline payments already verified by the property; totals cannot exceed the quoted total. This does not indicate payment-provider verification or card capture.

## Quality requirements

Semantic accessible HTML; keyboard operation; responsive layouts; server-side authorization and validation; safe output rendering; query indexes for availability; migration-backed PostgreSQL; structured API errors; reduced-motion support; privacy-conscious retention; and tested browser/API workflows.

## Availability rules

Stays use a half-open interval `[checkIn, checkOut)`. Existing confirmed reservations overlap when `existing.checkIn < requested.checkOut AND existing.checkOut > requested.checkIn`. A physical room may belong to at most one overlapping confirmed reservation. Transaction isolation/locking must protect simultaneous allocation.
