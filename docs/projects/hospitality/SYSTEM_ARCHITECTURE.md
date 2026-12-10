# System Architecture — Escape the Ordinary

The hotel frontend is a separate Vite app in `apps/hotel-website`. It uses the shared NestJS API, Prisma client and PostgreSQL database in `backend/`. Product modules expose public catalog/search and reservation endpoints, plus ADMIN-guarded management endpoints. Shared staff authentication is reused; customer booking management uses high-entropy bearer credentials stored as hashes.

## Booking allocation

Use transactionally consistent availability checks and physical-room assignment. Candidate room allocation must be serialized per room or enforced with a PostgreSQL exclusion constraint on room ID and date range for blocking statuses. Confirmed booking and audit insertion commit atomically. Retries map conflicts to a clear unavailable response. Never trust client-supplied price or availability.

Uploads validate MIME signatures/size and are stored outside the web root. Production should replace local storage with durable object storage. Payment integrations are adapter boundaries and remain disabled until credentials and webhook verification are configured.
