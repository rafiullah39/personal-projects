# Beyond Properties — API

Base path: `/api/real-estate`. Current public endpoints:

- `GET /properties`: active listings only. Optional `location`, `propertyType`, `listingType`, `minPrice`, `maxPrice`, `bedrooms`, `bathrooms`, `sort` (`newest`, `price-asc`, `price-desc`), `page` and `limit` (maximum 50). Returns `{ items, total, page, limit, pages }`.
- `GET /properties/:slug`: active property details with ordered image metadata and agent profile. Draft and missing listings return 404.
- `GET /agents`: active agent profiles.
- `POST /properties/:slug/inquiries`: JSON `{ name, email, phone?, message }`; returns `{ id, status, createdAt }`. Records are persisted with `NEW` status.
- `POST /properties/:slug/viewings`: JSON `{ name, email, phone?, requestedAt }`, where `requestedAt` is ISO 8601 and one hour to 90 days ahead. Returns `{ id, status, requestedAt }`, initially `REQUESTED` pending agent confirmation.
- `GET /favorites?visitorKey=<64 hex characters>`: active listing slugs saved by this browser visitor.
- `POST /properties/:slug/favorite` and `DELETE /properties/:slug/favorite`: JSON `{ visitorKey }`. Favorites are persisted using a SHA-256 hash of the browser key, and the browser keeps the raw key in local storage. Clearing browser storage loses access to those favorites. This visitor key is not an account identity or a cross-device sync mechanism.

Creation returns 201, invalid data 400, unpublished/missing listings 404, and rate limit 429. Inquiry and viewing routes allow five requests per minute per caller in the current single-process API. Agent/admin property and lead management, image delivery, and durable production throttling are planned and not available yet.

Staff endpoints require the existing `Authorization: Bearer <session-token>` login. `GET/POST /admin/properties`, `PATCH /admin/properties/:id`, `GET /admin/inquiries`, `PATCH /admin/inquiries/:id`, `GET /admin/viewings`, and `PATCH /admin/viewings/:id` are available to authenticated staff. Manager accounts are linked by the matching agent profile email (or explicit relation), and their operations are scoped to those listings. Administrators may manage all listings and use `GET/POST /admin/agents` and `PUT /admin/agents/:id` to maintain agent profiles. New listings default to draft unless a status is submitted; publishing requires an active agent assignment. Image routes remain unimplemented.
