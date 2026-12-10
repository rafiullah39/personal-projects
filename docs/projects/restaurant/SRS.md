# Saffron Experience — software requirements

## Roles and constraints

Guest endpoints are public; ADMIN and MANAGER use authenticated database sessions. ADMIN alone may change categories and hours. Frontend is vanilla JavaScript with Vite. Backend is NestJS with PostgreSQL and Prisma. Dates are ISO 8601 instants; opening hours use a configured IANA timezone.

## Functional requirements

| ID | Requirement | Current state |
| --- | --- | --- |
| SFR-01 | List and search available dishes by name/category | Implemented |
| SFR-02 | Open dish details with price and description | Implemented |
| SFR-03 | Show gallery images and allow staff upload/visibility changes | Local development implementation |
| SFR-04 | Create validated persistent reservations | Implemented |
| SFR-05 | Block closed hours and over-capacity slots | Implemented with provisional capacity |
| SFR-06 | Retrieve/cancel a booking using a private token | Implemented |
| SFR-07 | Store guest inquiries for staff review | Implemented |
| SFR-08 | Authenticate staff and enforce roles | Implemented, including admin account creation/deactivation; recovery pending |
| SFR-09 | Manage menu, hours, reservations, inquiries | Core functions implemented, including dish edit/archive; audit coverage incomplete |
| SFR-10 | Notify guests of booking changes | Pending |
| SFR-11 | Store business contact/location details and publish only after staff verification | Implemented; real data entry pending |

## Nonfunctional requirements

| ID | Requirement | Current state |
| --- | --- | --- |
| SNR-01 | Responsive at common mobile and desktop widths | Browser checks pass for two viewports |
| SNR-02 | Keyboard and screen-reader accessible | Automated WCAG checks pass; manual audit pending |
| SNR-03 | Secure secrets and password hashes | Environment secrets and salted scrypt hashes implemented |
| SNR-04 | Durable images across deploys | Pending object storage |
| SNR-05 | Safe concurrent booking | Serializable transaction used; load test pending |
| SNR-06 | Structured logs and monitoring | Pending |

## Validation and errors

Reservation party size is 1–12; booking window is 1 hour to 90 days; slots are half-hour aligned in local business time. Invalid inputs return 400, missing records 404, capacity/concurrency conflicts 409, absent schedule 503, unauthorized staff access 401, and forbidden role actions 403. Requests may receive 429 after rate limits. Unknown business location and menu content must not be represented as verified fact.
