# Security Standards

- Validate all API bodies with DTO allowlists, bounded field lengths and domain rules.
- Enforce authorization at the server for each route and object; public queries select public fields only.
- Hash passwords with scrypt and session/management tokens with SHA-256; return a raw token only at issuance.
- Apply rate limits to login and public form endpoints. Production requires a distributed limiter.
- Check uploaded image signatures, MIME type, size, randomized names and ownership; use durable object storage in production.
- Use parameterized Prisma queries, transaction boundaries for race-sensitive operations and generic authentication failures.
- Keep secrets out of Vite/browser bundles and Git. Configure exact CORS origins and HTTPS.
- Minimize personal data, redact logs, define retention/deletion, encrypt backups and verify restores.
- Run dependency, authorization, upload, concurrency and accessibility checks before deployment.

Healthcare collects identity and scheduling details only; no diagnoses, prescriptions, medical notes or clinical advice are part of the schema. Production healthcare use requires independent privacy/legal/security review.
