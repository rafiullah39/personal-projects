# Beyond Properties — software requirements

Roles: public visitor, agent, and administrator. The frontend uses vanilla JavaScript and Vite; NestJS, PostgreSQL, and Prisma provide APIs and persistence.

| ID | Requirement |
| --- | --- |
| RE-F01 | List active properties with pagination and sorting. |
| RE-F02 | Filter by location, price, type, bedrooms, bathrooms, and status. |
| RE-F03 | Show full property detail, gallery, agent, and accurate status. |
| RE-F04 | Persist favorites for a visitor or account. |
| RE-F05 | Persist validated inquiries and viewing requests. |
| RE-F06 | Authenticate agents/admins and limit mutations by assignment and role. |
| RE-F07 | Manage listings, images, agents, leads, appointments, and availability. |
| RE-N01 | Support responsive and keyboard-accessible layouts. |
| RE-N02 | Protect contact data and rate-limit public forms. |
| RE-N03 | Do not display a map marker without verified coordinates. |
| RE-N04 | Keep image storage durable and backed up in production. |

Implemented locally: RE-F01–F07 are substantially available, including active listing pagination/filtering, detail and image delivery, visitor favorites, inquiries/viewings, authenticated role-scoped listing operations, agent profiles, and lead/appointment status updates. Image files use a configurable local directory for development; durable production storage and backup remain required (RE-N04). Responsive and automated accessibility checks cover the main visitor and staff journeys; a Beyond-specific full accessibility audit remains open (RE-N01). Public inquiry/viewing routes are rate-limited per process, not across replicas (RE-N02). No maps are rendered without verified coordinates (RE-N03). Missing/unpublished listings return 404, invalid inputs 400, unauthenticated staff access 401, and throttled public forms 429. Production launch checks remain pending.
