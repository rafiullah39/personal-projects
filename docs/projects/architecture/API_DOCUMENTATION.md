# Form & Space — API documentation

Base path `/api/architecture`.

## Public
- `GET /projects` — published project list; optional `category`, `q`, `year`, `page`, `limit`.
- `GET /projects/:slug` — published project detail and visible ordered images.
- `GET /services`, `GET /team` — published studio content.
- `POST /inquiries` — contact, quote or consultation request.

## Staff (bearer token)
- `GET/POST /admin/projects`, `PATCH/DELETE /admin/projects/:id` — manage project records.
- `POST/DELETE /admin/projects/:id/images` — add/remove approved image references.
- `GET/POST /admin/services`, `PATCH /admin/services/:id` — service CMS.
- `GET/POST /admin/team`, `PATCH /admin/team/:id` — team CMS.
- `GET /admin/inquiries`, `PATCH /admin/inquiries/:id` — inquiry pipeline.

Invalid fields return 400; missing/expired auth 401; insufficient role 403; unavailable public slugs 404; duplicate slugs conflict; public throttling returns 429. Source DTOs define exact fields.
