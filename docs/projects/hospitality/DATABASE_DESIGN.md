# Database Design — Escape the Ordinary

Planned entities: `HotelProfile`, `HotelRoomType`, `HotelRoom`, `HotelRatePeriod`, `HotelOffer`, `HotelService`, `HotelGalleryImage`, `HotelReservation`, `HotelReservationRoom`, `HotelPaymentRecord`, and `HotelAuditLog`.

Room types define capacity and public content; physical rooms provide allocatable inventory. Rate periods store currency and nightly amounts over half-open date ranges. Reservations snapshot guest count, dates, totals, and currency so later price edits do not rewrite history. Room allocations reference a physical room and reservation and enforce non-overlap for inventory-blocking statuses. Payment rows store method/provider reference/status, never card data. Index dates, status, room type, references, and guest email. Hash guest management credentials and retain audit actor/action/summary.
