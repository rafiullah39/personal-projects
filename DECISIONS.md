# Decisions

- 2026-12-10: Use one monorepo with ten independent app directories and a shared API. This keeps common infrastructure centralized while preserving separate product identities.
- 2026-12-10: Keep the repository private initially, as requested.
- 2026-12-10: Use the exact frontend and backend stack in the master specification.
- 2026-12-10: Keep reservation controls disabled until the database transaction and validation path exists, so the UI cannot claim a booking that was never stored.
- 2026-12-10: User chose to leave the GitHub repository public for now; this supersedes the initial private visibility request.
- 2026-12-10: Use a provisional 30-guest capacity per half-hour slot until business-specific seating and hours are configured. This rule must be revisited before launch.
