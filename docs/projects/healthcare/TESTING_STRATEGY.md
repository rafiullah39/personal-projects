# Testing Strategy — Health Beyond Limits

## Unit/integration
Cover email normalization, password/session hashing, role guards, private query scoping, availability rules, appointment state transitions and transactional conflicts using PostgreSQL.

## Essential cases
1. Public doctor list omits unpublished profiles and private fields.
2. Patient A cannot list/read/cancel Patient B's appointment.
3. Doctor A cannot access doctor B's schedule.
4. Receptionist can confirm a request but cannot edit clinic admin setup.
5. Two concurrent requests for one slot yield one booking and one 409.
6. A public request does not report confirmed before receptionist action.
7. Expired session and invalid role are rejected; invalid login is throttled.
8. Directory CRUD validates required fields and publication state.

Run API integration, frontend unit where present, desktop/mobile Playwright journeys, keyboard/focus and axe scans, authorization probes, migration checks and dependency review. Do not use real patient information in test fixtures. Performance tests should use synthetic clinic/schedule data only.
