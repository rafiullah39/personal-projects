# Deployment Guide — Escape the Ordinary

1. Configure Node 20+, PostgreSQL, `DATABASE_URL`, `FRONTEND_ORIGINS`, and a production-safe staff bootstrap process.
2. Apply committed Prisma migrations with `prisma migrate deploy`; never run development migrations in production.
3. Build the API and Vite app; configure `/api/hospitality` and the frontend origin.
4. Configure durable private/public media storage, backups, monitoring, HTTPS, secure cookies or token policies, rate limits, retention and incident response.
5. Add real property details, approved content, accurate timezone/currency/policies and inventory only after the operator verifies them.
6. Keep card data out of the app; configure a payment provider and signed webhooks before recording captured payments.
7. Test backup restoration and concurrent booking conflict behavior before opening reservations.


Room image bytes are stored under `HOTEL_UPLOAD_DIR` (default `uploads/hotel`). Configure a durable, backed-up volume at that path before production use; PostgreSQL stores only file metadata. Guest inquiries are persisted in PostgreSQL and require retention/privacy policy review before a live launch.
