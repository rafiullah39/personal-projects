# Saffron API (current implementation)

All paths are prefixed with `/api/restaurant`. JSON requests use `Content-Type: application/json`.

## Guest endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/menu?q=&category=` | Available dishes, optionally filtered |
| GET | `/hours` | Configured weekly opening hours |
| GET | `/profile` | `{ profile: null }` until staff publish verified contact details |
| GET | `/menu/:slug` | Available dish details |
| GET | `/gallery` | Visible gallery images |
| GET | `/gallery/:id/file` | Gallery image bytes |
| POST | `/reservations` | Create a reservation; returns ID, status, start time, and one-time management token |
| POST | `/reservations/manage` | Look up a reservation with `{ "token": "..." }` |
| POST | `/reservations/cancel` | Cancel an active reservation with `{ "token": "..." }` |
| POST | `/inquiries` | Save a contact inquiry |

A reservation body requires `guestName`, `guestEmail`, `partySize` (1–12), and `startsAt` as an ISO 8601 date-time. `guestPhone` and `notes` are optional. The booking time must be at least one hour and at most 90 days ahead, within configured local opening hours, and on a half-hour boundary. At most 30 guests can be booked in one slot. A missing schedule returns 503; invalid input returns 400; a full slot or concurrent conflict returns 409. The management token is returned only at creation; guests must save it.

An inquiry body requires `name`, `email`, and `message` (10–3000 characters). No email notification is sent yet.

## Staff endpoints

Staff log in with `POST /api/staff/auth/login` using `email` and `password`. The response includes a 12-hour bearer session token and role. Send `Authorization: Bearer <token>` to staff endpoints. `POST /api/staff/auth/logout` revokes the session. Missing or invalid credentials return 401; insufficient role returns 403. Admin-only actions include category creation and opening-hours changes.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/admin/categories` | List categories |
| GET | `/admin/dishes` | List dishes, including hidden items |
| POST | `/admin/categories` | Create category (ADMIN only) |
| POST | `/admin/dishes` | Create dish |
| PATCH | `/admin/dishes/:id` | Change name, description, price, or availability |
| DELETE | `/admin/dishes/:id` | Archive a dish; preserve its database record |
| POST | `/admin/hours` | Upsert one weekday's hours (ADMIN only) |
| GET | `/admin/profile` | Get draft or published business details |
| PUT | `/admin/profile` | Upsert business details and publication status (ADMIN only) |
| GET | `/admin/gallery` | List all uploaded images |
| POST | `/admin/gallery` | Upload PNG, JPEG, or WebP image (multipart `image` and `alt`, 5 MB maximum) |
| PATCH | `/admin/gallery/:id` | Set image `visible` boolean |
| POST | `/admin/reservations` | Create a reservation for a guest, applying the same booking rules |
| GET | `/admin/reservations` | First 100 reservations by start time |
| PATCH | `/admin/reservations/:id` | Update reservation status |
| GET | `/admin/inquiries` | Latest 100 inquiries |
| PATCH | `/admin/inquiries/:id/resolve` | Mark inquiry resolved |

Staff account administration, password recovery, pagination, production image storage, distributed rate limits, and audit logging are still pending.

The API applies a basic in-memory limit of 60 requests/minute globally and 10 requests/minute to login and reservation creation, and 5 requests/minute to inquiry creation. Production deployments with multiple instances need a shared rate-limit store.

## Staff account administration

`GET /api/staff/users` lists up to 100 accounts without password hashes. `POST /api/staff/users` creates an account with `email`, a password of at least 14 characters, and `role` (`ADMIN` or `MANAGER`). `PATCH /api/staff/users/:id` updates active state, role, or password and revokes existing sessions when security-relevant values change. Only ADMIN can use these endpoints; the last active administrator cannot be deactivated or demoted. Password recovery by email is not yet available.
