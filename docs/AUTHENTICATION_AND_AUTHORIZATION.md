# Authentication and Authorization

The shared staff account system uses ADMIN/MANAGER roles, salted scrypt password hashes, hashed opaque bearer tokens, 12-hour revocable sessions and active-account checks. Route guards check role and business-object ownership. Domain modules add narrower mappings where generic roles are too broad (for example healthcare doctor and receptionist access).

Education has scoped student, guardian and faculty identities. Healthcare patient accounts use separate scrypt credentials and hashed sessions; patient queries are filtered by authenticated patient id. Hospitality uses one-time booking-management codes for its documented guest model. Public anonymous carts and favorites are not staff identities.

Never trust a client-supplied actor id/role. Avoid putting tokens in local storage; healthcare currently keeps its patient bearer token in page memory and the patient must sign in again after reload. Verify expiry, sign-out, inactive users, role boundaries and horizontal-access attempts in integration tests. Account recovery and external identity providers are not assumed configured.
