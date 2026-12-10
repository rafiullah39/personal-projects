# Saffron Experience — database design

PostgreSQL schema is defined in `backend/prisma/schema.prisma` and changed through versioned Prisma migrations. IDs are CUID strings except weekday values. Timestamps use PostgreSQL timestamps through Prisma; public APIs use ISO 8601.

| Entity | Key fields and constraints | Relationship / index |
| --- | --- | --- |
| MenuCategory | `id`, unique `name`, `sortOrder` | One-to-many Dish |
| Dish | `id`, unique `slug`, `name`, `description`, positive `priceCents`, `available`, nullable `archivedAt`, `categoryId`, optional `imageUrl` | Category FK; category/availability index |
| OpeningHours | `id`, unique `dayOfWeek` (0–6), `opensAt`, `closesAt`, `closed` | One row per weekday |
| Reservation | `id`, contact details, `partySize`, `startsAt`, `status`, notes, unique nullable `managementTokenHash` | Start/status and guest-email indexes |
| ContactInquiry | `id`, contact details, message, `resolved`, `createdAt` | Created-at index |
| StaffUser | `id`, unique email, `passwordHash`, role, active flag | One-to-many StaffSession |
| StaffSession | `id`, unique token hash, user FK, expiry | User/expiry index; cascade delete |
| RestaurantProfile | Singleton `saffron`; address, city, country, phone, email, publication flag | Public endpoint returns only published data |
| GalleryImage | `id`, unique file name, MIME type, alt text, visible flag | Visibility/created index |

Reservation capacity is currently enforced by a serializable transaction over the start time rather than a separate table. This must be load tested and revised for table-level availability. Token hashes should be retained only as long as needed for management; inquiries and reservation contact data need a client-approved retention schedule. Uploaded files require backup/cleanup coordination with gallery metadata.
