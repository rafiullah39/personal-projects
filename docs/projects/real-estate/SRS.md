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

Current state: planning/setup only. Error conditions should include 400 invalid input, 401 unauthenticated, 403 forbidden, 404 missing/unpublished property, 409 conflicting appointment where scheduling rules require it, and 429 throttled requests.
