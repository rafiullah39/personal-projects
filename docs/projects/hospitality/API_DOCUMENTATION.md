# API Documentation — Escape the Ordinary

Base prefix: `/api/hospitality`.

## Public

- `GET /room-types` and `GET /room-types/:slug` — active room types with gallery image metadata.
- `GET /rooms?checkIn=YYYY-MM-DD&checkOut=YYYY-MM-DD&guests=N` — available inventory and server-calculated quote.
- `GET /offers`, `GET /services`, `GET /profile` — published content only.
- `POST /reservations` — validated guest/date/room request; returns persisted status, reference and one-time management credential.
- `POST /reservations/manage` — private lookup with management credential.
- `POST /reservations/cancel` — policy/status checked cancellation.
- `POST /inquiries` — rate-limited guest request persisted for staff follow-up; no email delivery is configured.

## Staff (ADMIN)

- `GET/POST/PATCH /admin/profile`, `/admin/room-types`, `/admin/rooms`, `/admin/rates`, `/admin/offers`, `/admin/services`. Availability/publication toggles use `/availability` and `/publication` suffixes.
- `GET /admin/inquiries` and `PATCH /admin/inquiries/:id` list and triage guest messages. `POST /admin/room-types/:id/images` uploads room photography; `DELETE /admin/room-types/:id/images/:imageId` removes it.
- `GET /admin/reservations` and `PATCH /admin/reservations/:id` for allowed transitions.
- `POST /admin/reservations/:id/payments` records staff-verified offline payments and prevents recorded totals above the reservation total; it does not capture or verify funds.
- `GET /admin/reports/occupancy?from=&to=` for persisted occupancy aggregates.

Room gallery uploads accept PNG, JPEG and WebP image signatures up to 8 MB, store metadata in PostgreSQL and bytes in the configured `HOTEL_UPLOAD_DIR`, and are served only for active room types. Production deployments require durable backed-up storage at that path. Guest accounts/password recovery, email delivery, card payments and deposits are not implemented/configured.

Exact DTOs and responses follow implementation; validation errors use NestJS structured HTTP responses. Do not expose customer contact or management hashes in public listings.
