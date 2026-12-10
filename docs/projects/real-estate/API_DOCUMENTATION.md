# Beyond Properties — API

Base path: `/api/real-estate`. Current public endpoints:

- `GET /properties`: active listings only. Optional `location`, `propertyType`, `listingType`, `minPrice`, `maxPrice`, `bedrooms`, `bathrooms`, `sort` (`newest`, `price-asc`, `price-desc`), `page` and `limit` (maximum 50). Returns `{ items, total, page, limit, pages }`.
- `GET /properties/:slug`: active property details with ordered image metadata and agent profile. Draft and missing listings return 404.
- `GET /agents`: active agent profiles.
- `POST /properties/:slug/inquiries`: JSON `{ name, email, phone?, message }`; returns `{ id, status, createdAt }`. Records are persisted with `NEW` status.
- `POST /properties/:slug/viewings`: JSON `{ name, email, phone?, requestedAt }`, where `requestedAt` is ISO 8601 and one hour to 90 days ahead. Returns `{ id, status, requestedAt }`, initially `REQUESTED` pending agent confirmation.

Creation returns 201, invalid data 400, unpublished/missing listings 404, and rate limit 429. Inquiry and viewing routes allow five requests per minute per caller in the current single-process API. Agent/admin property and lead management, image delivery, favorites, and durable production throttling are planned and not available yet.
