# Saffron Experience — user guide

## Guests

Browse the menu, use search and category filtering to narrow dishes, and select a dish for details. Review gallery images when staff have uploaded them. To request a table, enter your name, email, party size, and date/time; a success message appears only after the database stores the booking. Save the reference and private management token shown then. Enter the token in **Manage a reservation** to view or cancel the booking. Contact inquiries are stored for staff review; no automatic reply is sent yet.

Bookings can fail if the restaurant has not configured that day's hours, the selected time is too soon/far away, the slot is outside hours, or capacity is full. Choose another available time or contact the restaurant after verified contact details are published.

## Staff

An administrator must create the first account through the CLI. Open `/admin.html`, sign in with email and password, and use the staff workspace to manage categories, create/edit/archive dishes, set hours, reservations, inquiries, and gallery images. ADMIN can create categories and change hours; MANAGER can handle ordinary menu/reservation/inquiry/gallery tasks. Use **Sign out** at the end of a shift. The page does not save the session across reloads.

Administrators can enter verified address, phone, and email details as a draft and publish them when ready. They can also create and deactivate staff accounts in the staff workspace. Share temporary passwords privately and have the administrator rotate them through the API; self-service password reset is not yet available. Current limits: email notifications, complete menu editing, and production image storage are not yet available. Do not use this product for live restaurant operations until release checks pass.
