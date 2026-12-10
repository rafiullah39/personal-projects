# API Documentation — Creative Universe

Base prefix: `/api/agency`.

## Public endpoints

- `GET /profile`, `/services`, `/services/:slug`, `/projects`, `/projects/:slug`, `/team`, `/articles`, `/articles/:slug` return published public content only.
- `POST /inquiries` persists contact requests (rate limited).
- `POST /briefs` persists a project brief and related inquiry (rate limited).
- `GET /consultations/slots?from=&to=` returns active future openings.
- `POST /consultations/requests` requests an open slot; returns `REQUESTED`, not a provider calendar confirmation.

Example inquiry body:

```json
{"name":"Alex Example","email":"alex@example.com","subject":"Website redesign","message":"We are planning a new public site and would like to discuss scope."}
```

## Staff endpoints (Bearer session)

- `GET/POST/PATCH /admin/services`, `/admin/projects`, `/admin/team`, `/admin/articles` manage content and SEO; separate publication endpoints control public visibility.
- `GET /admin/inquiries?status=&assignedTo=` filters the lead queue; `PATCH /admin/inquiries/:id` updates status/assignment.
- `GET/POST/PATCH /admin/consultations/slots` manages available times; `PATCH /admin/consultations/requests/:id` confirms/cancels requests.
- `POST/DELETE /admin/projects/:id/images` manages verified image media.

## Responses and errors

Create requests return an opaque reference, status and timestamp; never return private admin notes or other leads. Use 201 on create, 200 on reads/updates, 400 validation, 401 unauthenticated, 403 out-of-scope role/assignment, 404 unavailable or unpublished item, 409 duplicate slug/slot conflicts, and 429 throttling. List endpoints are paginated with bounded `page` and `limit`.

This contract is the planned API; update endpoint details and examples as routes are implemented. No email, CRM or calendar provider API is enabled.
