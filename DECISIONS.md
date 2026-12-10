# Decisions

- 2026-12-11: Keep interactive UI previews as a separate static layer with explicitly fictional data. Browser-only forms and saved selections demonstrate flows without replacing the source apps' real PostgreSQL persistence or implying live operations.

- 2026-12-10: Use one monorepo with ten independent app directories and a shared API. This keeps common infrastructure centralized while preserving separate product identities.
- 2026-12-10: Keep the repository private initially, as requested.
- 2026-12-10: Use the exact frontend and backend stack in the master specification.
- 2026-12-10: Keep reservation controls disabled until the database transaction and validation path exists, so the UI cannot claim a booking that was never stored.
- 2026-12-10: User chose to leave the GitHub repository public for now; this supersedes the initial private visibility request.
- 2026-12-10: Use a provisional 30-guest capacity per half-hour slot until business-specific seating and hours are configured. This rule must be revisited before launch.
- 2026-12-10: Keep the staff API behind an environment-provided token while account authentication is built. The placeholder token in `.env.example` is intentionally invalid.
- 2026-12-10: Fail booking when opening hours are not configured; do not accept a reservation for an unknown schedule.
- 2026-12-10: Issue a random reservation management token once, store only its SHA-256 hash, and never expose the hash through public responses.
- 2026-12-10: Replaced the temporary shared staff token with database-backed ADMIN and MANAGER accounts, salted scrypt password hashes, and 12-hour revocable sessions.
- 2026-12-10: Store gallery files on local disk during development with database metadata and strict image type/size checks; production deployment requires durable object storage.
- 2026-12-10: Apply in-memory rate limits during development; distributed production rate limits remain a deployment task.

- Escape the Ordinary guest reservation management uses a high-entropy, one-time-displayed 256-bit booking code stored only as a SHA-256 hash, rather than guest accounts and password recovery. This keeps public booking usable without collecting a reusable password; email delivery remains an operator-configured launch requirement.
- Escape the Ordinary hotel image bytes use a configurable local `HOTEL_UPLOAD_DIR` with signature checks, size limits, randomized filenames, and database metadata. Production requires a durable backed-up volume or object storage.
