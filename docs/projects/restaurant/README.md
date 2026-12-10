# Saffron Experience — implementation brief

Saffron is a premium restaurant site for guests seeking menu details, opening hours, and reliable table booking. Staff need secure tools for menu items, hours, reservations, inquiries, and imagery.

## Current scope

The frontend has a responsive visual foundation and transparent unavailable states for menu and reservations. No booking is accepted until the live API and database workflow are implemented. The API currently exposes only a health endpoint. Prisma defines initial menu, reservation, and opening-hours entities; migrations and authorization remain to be implemented.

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
