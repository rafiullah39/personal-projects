# AutoVerse — Project overview

AutoVerse is a premium automotive showroom and dealership operations product. The experience helps visitors discover inventory, inspect vehicle details and specifications, compare saved vehicles, choose a color presentation, and request a test drive or dealership contact. Staff manage vehicles, inventory, appointments, and inquiries through a protected console.

## Product principles
- Be clear about listing status and vehicle availability; never imply a vehicle is available without a current inventory record.
- Use original UI artwork and an honest 2D visual fallback when licensed 3D models are unavailable.
- Persist customer requests and dealership records in PostgreSQL.
- Keep contact details, pricing and real vehicle stock configurable by the dealership.

## Stack
Vite, semantic HTML/CSS/JavaScript, NestJS, PostgreSQL, Prisma, existing staff authentication, Jest/Supertest and Playwright.

## Main roles
Visitors browse and request contact or test drives. ADMIN users manage inventory and lead workflows. MANAGER access is limited to operational vehicle and appointment tasks according to configured staff policy.

## Scope limits
No payment, finance approval, valuation promise, or real 3D viewer is represented without the corresponding provider or licensed asset. Production vehicle content and dealer terms must be supplied by the operator.
