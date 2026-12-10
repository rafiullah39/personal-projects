# Urban Experience — software requirements

Roles: shopper, staff manager, administrator. Vite/vanilla JS frontend; NestJS, PostgreSQL, Prisma API.

| ID | Requirement |
|---|---|
| UE-F01 | List active products with category, search, price sort, pagination. |
| UE-F02 | Show product detail, imagery, price, stock. |
| UE-F03 | Persist anonymous cart using random secret token; store only its hash. |
| UE-F04 | Validate quantity and stock on writes and checkout. |
| UE-F05 | Create order and immutable item snapshots transactionally. |
| UE-F06 | Prevent overselling under concurrent checkouts. |
| UE-F07 | Restrict staff operations by role. |
| UE-N01 | Responsive, keyboard usable; provide loading/empty/error/success states. |
| UE-N02 | Money is integer cents; ignore client-calculated totals. |
| UE-N03 | Payment stays unpaid until provider verification. |

Current milestone: schema and migration applied; storefront, cart/order APIs, staff tools, and verification are in progress.
