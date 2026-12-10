# Blockers

- The ten static Vercel UI previews do not include the shared API or a hosted PostgreSQL database. Their sample requests stay in browser local storage. Nine preview projects retain the Vercel team's sign-in protection; the portfolio preview is public. Removing protection from the nine projects requires explicit authorization because it changes their access settings.

- The user chose to leave `personal-projects` public for now. The connected GitHub integration cannot change visibility (HTTP 403), but Git push works.
- Saffron launch-specific information is unavailable: verified venue address/contact details, real operating schedule, approved menu and media, and deployment/provider credentials. The editable profile remains unpublished until verified data is supplied. Local gallery storage must be mounted and backed up or replaced by object storage for production. These do not block continued development of the portfolio collection.

- Escape the Ordinary launch configuration is not live: verified property identity, licensed property photography, local cancellation/refund/privacy terms, durable backed-up image volume, email delivery, and payment-provider credentials have not been supplied. Guest management uses one-time booking codes; no guest account recovery workflow is needed for that model.
- AutoVerse has no dealership-approved inventory/contact/price data or licensed vehicle photography/3D assets yet. Until supplied, it uses no seeded dealership inventory and clearly labeled original 2D illustration fallbacks. Durable media hosting, privacy/terms, CRM/email delivery, and production deployment credentials also remain unconfigured.
- Form & Space has no verified studio identity/contact, approved project/client narratives or licensed project photos. It uses no seeded commissions and presents original geometric fallbacks. Production media hosting, studio privacy/retention terms, email delivery and deployment configuration remain unconfigured; the 3D/walkthrough enhancement awaits licensed assets.
- Healthcare has no verified clinic identity, clinician credentials, service list, local policy/retention review or production credentials. Email/SMS notifications, secure cookie-backed patient sessions/recovery, production monitoring/backups and deployment configuration remain unconfigured. Do not use the local product with real patient data until independently reviewed.
# Active verification notes

- Portfolio Playwright journeys pass on desktop and mobile, including filtering, case study navigation/frame toggles and persisting a contact inquiry. Axe scans pass on collection and case-study pages. Domain, analytics and launch configuration remain unconfigured.
- Portfolio inquiry persistence requires the shared PostgreSQL database and API to be running. Email delivery is not configured.
