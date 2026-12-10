# AutoVerse — API documentation

Base path: `/api/automotive`.

## Public
- `GET /vehicles` — published catalog with query, category, make, price and pagination filters.
- `GET /vehicles/:slug` — published details and inventory status.
- `POST /inquiries` — submit a vehicle or general inquiry.
- `POST /test-drives` — request a preferred appointment; request is pending until staff confirms it.

## Staff (bearer token required)
- `GET/POST /admin/vehicles` — list/create vehicle records.
- `PATCH/DELETE /admin/vehicles/:id` — update or archive inventory.
- `GET /admin/inquiries`, `PATCH /admin/inquiries/:id` — review and change lead status.
- `GET /admin/test-drives`, `PATCH /admin/test-drives/:id` — review and manage requests.

DTO validation returns 400 for invalid fields; auth returns 401/403; unknown public slugs return 404; duplicate slugs return conflict; public intake may return 429 when throttled. Exact shipped DTO fields are defined in source.
