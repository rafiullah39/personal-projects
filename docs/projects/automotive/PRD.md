# AutoVerse — Product requirements

## Audience and outcomes
Vehicle shoppers need an attractive, usable way to find a suitable car, understand its features and availability, compare options, and contact a dealership. Dealership staff need accurate inventory and an actionable request queue.

## Visitor requirements
1. Browse, search and filter vehicles by make, model, type, price, year and availability.
2. Open a vehicle detail page with specifications, images or an honest visual fallback, color selection, price and stock state.
3. Compare selected vehicles side by side and keep the selection across page navigation.
4. Request a test drive with contact details and preferred time; submit a general vehicle inquiry.
5. Receive clear success, validation and unavailable states.

## Staff requirements
1. Require staff authentication for all management routes.
2. Create, edit, publish/archive vehicle listings and update stock status.
3. Review and update test-drive and inquiry statuses.
4. Preserve customer requests and audit changes where appropriate.

## Quality requirements
Responsive, keyboard usable, reduced-motion aware, accessible names and contrast, validated inputs, rate-limited public forms, private customer data, and no fake inventory in production defaults.

## Acceptance
Core flows must persist to PostgreSQL and pass API plus desktop/mobile browser checks before the product is marked complete. 3D remains optional until a licensed model and renderer are supplied.
