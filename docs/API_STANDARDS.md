# API Standards

Base prefix is `/api`. Use resource-oriented JSON endpoints, DTO validation, consistent HTTP errors and explicit pagination bounds. `GET` public responses must omit unpublished or private data. `POST` creates records and returns their identifiers/status; `PATCH` applies validated changes; `DELETE` archives or removes according to domain history rules.

Private routes require bearer session credentials and server-resolved scope. Use 400 for validation, 401 for missing/expired credentials, 403 for insufficient role/scope, 404 for absent or non-owned records, 409 for state/availability conflicts and 429 for throttling. Do not return hashes, session tokens after login, private patient data, credentials or internal storage paths. Document whether a request is pending or confirmed. See each product API document for endpoint contracts.
