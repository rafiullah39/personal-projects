# AutoVerse — Database design

## Tables
- `Vehicle`: unique slug, identity, model year, category, price/currency, overview, specifications JSON, exterior color options JSON, stock count/status, publish/archive timestamps and SEO metadata.
- `VehicleImage`: vehicle relation, URL or storage key, alt text, ordering and visibility.
- `TestDriveRequest`: optional vehicle relation, customer contact, preferred date/time, notes, lifecycle status and timestamps.
- `VehicleInquiry`: optional vehicle relation, customer contact, message, status, optional assigned staff and timestamps.

Requests preserve an inquiry snapshot even if a listing is later archived. Vehicle deletion should be soft archival to preserve request references. Index published/category/price and request status/date for public and staff queries. PostgreSQL migration is authoritative; sample inventory is not seeded automatically.
