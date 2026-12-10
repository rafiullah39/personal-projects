# Saffron Experience — product requirements

## Vision and goals

Deliver an editorial restaurant experience backed by a working reservation and content system. The guest journey must remain clear on mobile, and staff must be able to manage operational data without changing source files.

## Personas and journeys

- **New guest:** explores the story and menu, checks availability, books a table, receives a reference and private management token.
- **Returning guest:** retrieves a booking with that token and cancels it when needed.
- **Manager:** reviews reservations and inquiries, updates menu availability, uploads gallery images.
- **Administrator:** manages categories and operating hours as well as manager workflows.

## Functional scope

Menu categories, search, dish details, gallery, booking, cancellation, inquiry forms, and staff workflows are in progress. Current bookings are stored in PostgreSQL and constrained by configured hours, a one-hour lead time, a 90-day window, half-hour slots, and a provisional 30-guest slot capacity. The guest frontend shows loading, empty, success, and error states.

## MVP and acceptance

MVP requires complete guest and staff flows, real business information, licensed media, production authentication and storage, accessible interactions, email notifications, and deployment configuration. Acceptance requires passing database migration, authorization, booking conflict, desktop/mobile browser, accessibility, and security checks. Current tests do not constitute full acceptance.

## Future enhancements

Seat/table-level inventory, SMS reminders, deposits, loyalty accounts, analytics, and multilingual content should be considered after the core product is complete. No payment confirmation should be shown without a configured provider.
