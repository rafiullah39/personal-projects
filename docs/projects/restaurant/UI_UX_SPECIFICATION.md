# Saffron Experience — UI/UX specification

The visual direction is warm editorial dining: parchment background (`#f7f4ea`), saffron/copper action color (`#a85532`), dark brown text (`#2b271e`), Playfair Display headlines, and DM Sans body copy. The hero uses large serif typography and a stylized plate illustration until licensed photography is available. Animation should be restrained, respect `prefers-reduced-motion`, and never block forms.

The guest navigation links to Story, Menu, and Visit, with a reservation action. The main page presents story, searchable menu, gallery, booking, contact, and footer. Dish details open in a dialog. The staff page has sign-in, categories, dishes, hours, reservations, inquiries, and gallery controls. A future navigation pass should improve direct access to all guest sections and the staff editor's information hierarchy.

Inputs need visible labels, required-state validation, keyboard focus, and plain-language error messages. Booking success must include a persisted reference and a private management token. Empty menu/gallery and network errors need honest messages. At small widths, cards and forms collapse to one column and horizontal scrolling must not appear. Color contrast, focus states, dialog focus behavior, and screen-reader announcements require a dedicated audit before acceptance.
