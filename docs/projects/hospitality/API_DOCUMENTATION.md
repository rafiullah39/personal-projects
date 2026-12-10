# API Documentation — Escape the Ordinary

Base prefix: `/api/hospitality`.

## Public

- `GET /room-types` and `GET /room-types/:slug` — active room types and HTTPS gallery URLs.
- `GET /rooms?checkIn=YYYY-MM-DD&checkOut=YYYY-MM-DD&guests=N` — available inventory and server-calculated quote.
- `GET /offers`, `GET /services`, `GET /profile` — published content only.
- `POST /reservations` — validated guest/date/room request; returns persisted status, reference and one-time management credential.
- `POST /reservations/manage` — private lookup with management credential.
- `POST /reservations/cancel` — policy/status checked cancellation.
- Published property contact details are returned by `GET /profile`; an inquiry form is not implemented.

## Staff (ADMIN)

- `GET/POST/PATCH /admin/profile`, `/admin/room-types`, `/admin/rooms`, `/admin/rates`, `/admin/offers`, `/admin/services`. Availability/publication toggles use `/availability` and `/publication` suffixes.
- `GET /admin/reservations` and `PATCH /admin/reservations/:id` for allowed transitions.
- `POST /admin/reservations/:id/payments` records staff-verified offline payments and prevents recorded totals above the reservation total; it does not capture or verify funds.
- `GET /admin/reports/occupancy?from=&to=` for persisted occupancy aggregates.

Gallery images are HTTPS URLs supplied by administrators. Direct image uploads, guest accounts/password recovery, email delivery, inquiry submissions, card payments and deposits are not implemented/configured.

Exact DTOs and responses follow implementation; validation errors use NestJS structured HTTP responses. Do not expose customer contact or management hashes in public listings.
