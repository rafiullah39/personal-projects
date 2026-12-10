# Saffron API (current implementation)

All paths are prefixed with `/api/restaurant`. JSON requests use `Content-Type: application/json`.

## Guest endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/menu?q=&category=` | Available dishes, optionally filtered |
| GET | `/hours` | Configured weekly opening hours |
| POST | `/reservations` | Create a reservation; returns ID, status, start time, and one-time management token |
| POST | `/reservations/manage` | Look up a reservation with `{ "token": "..." }` |
| POST | `/reservations/cancel` | Cancel an active reservation with `{ "token": "..." }` |
| POST | `/inquiries` | Save a contact inquiry |

A reservation body requires `guestName`, `guestEmail`, `partySize` (1–12), and `startsAt` as an ISO 8601 date-time. `guestPhone` and `notes` are optional. The booking time must be at least one hour and at most 90 days ahead, within configured local opening hours, and on a half-hour boundary. At most 30 guests can be booked in one slot. A missing schedule returns 503; invalid input returns 400; a full slot or concurrent conflict returns 409. The management token is returned only at creation; guests must save it.

An inquiry body requires `name`, `email`, and `message` (10–3000 characters). No email notification is sent yet.

## Staff endpoints

All staff paths start `/admin` and require `Authorization: Bearer <RESTAURANT_STAFF_TOKEN>`. Without a configured token of at least 32 characters, the API returns 503. Missing or incorrect credentials return 401.

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/admin/categories` | Create category |
| POST | `/admin/dishes` | Create dish |
| PATCH | `/admin/dishes/:id` | Change name, description, price, or availability |
| POST | `/admin/hours` | Upsert one weekday's hours |
| GET | `/admin/reservations` | First 100 reservations by start time |
| PATCH | `/admin/reservations/:id` | Update reservation status |
| GET | `/admin/inquiries` | Latest 100 inquiries |
| PATCH | `/admin/inquiries/:id/resolve` | Mark inquiry resolved |

Staff account login, pagination, image upload, and audit logging are still pending. The staff token is a temporary development control, not the intended final authentication system.
