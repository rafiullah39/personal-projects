# Saffron Experience — implementation brief

Saffron is a premium restaurant site for guests seeking menu details, opening hours, and reliable table booking. Staff need secure tools for menu items, hours, reservations, inquiries, and imagery.

## Current scope

The frontend has a responsive visual foundation, a database-backed menu view, and a reservation form connected to the API. Prisma migrations are applied locally. Reservation creation validates input, opening hours, and slot capacity. Staff authorization and core management workflows are implemented; production hardening remains pending.

## Required journeys

1. Guest searches the menu by name and category, opens a dish, sees current price and availability.
2. Guest selects a date, time, and party size, supplies contact details, and receives a reference only after a database transaction succeeds. Invalid times and capacity conflicts must be rejected.
3. Guest manages a reservation through an authenticated account or secure reference flow.
4. Authorized staff create and update menu items, opening hours, images, and reservation status.
5. Authorized staff review contact inquiries and reservation history.

## Acceptance gates

- Database migrations run on a clean PostgreSQL instance.
- Menu and reservation API integration tests pass against PostgreSQL.
- Reservation conflict and invalid-input tests pass.
- Admin authorization tests prove guests cannot change records.
- Desktop and mobile end-to-end tests cover the main journeys.
- SEO metadata, accessibility, and local business details are verified.

## Design direction

Warm parchment, saffron orange, dark brown type, editorial serif headlines, and restrained motion. Photography requires licensed or original assets before launch. Keyboard navigation, readable contrast, and reduced-motion support are required.

## Current implementation notes

The API now provides menu, hours, inquiries, reservations, and token-based guest cancellation. A separate staff page supports category/dish entry, weekly hours, reservation status changes, and inquiry review. Staff access uses database accounts with ADMIN and MANAGER roles, salted password hashes, and expiring sessions. Account administration and recovery remain pending. See [API_DOCUMENTATION.md](API_DOCUMENTATION.md) for endpoint details. Browser checks cover desktop and mobile rendering and the guest inquiry, booking, lookup, and cancellation journey.

Gallery files are stored in the Cloud workspace under `uploads/restaurant` and ignored by Git. This is suitable for local development only; configure durable object storage before deployment. The guest browser journey is tested on desktop and mobile, including inquiry, booking, lookup, and cancellation.
