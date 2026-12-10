# Urban Experience — system architecture

Vite frontend consumes `/api/store`. Prisma/PostgreSQL stores categories, products, images, hashed anonymous cart tokens, cart items, orders/status/payment, and immutable order item snapshots. Server recalculates totals; order creation reserves stock transactionally. Payment adapter stays unavailable until merchant secrets and provider setup exist. Staff APIs reuse existing authenticated sessions and role guards.
