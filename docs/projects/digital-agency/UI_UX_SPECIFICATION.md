# UI/UX Specification — Creative Universe

## Visual direction

Expressive studio journal: warm paper, ink black, electric chartreuse and a restrained ultraviolet accent. Large condensed display lettering sits beside precise mono labels and readable sans-serif body copy. Layouts use asymmetry, oversized project numerals, cropped geometry and deliberate empty space. Do not imitate a named agency or insert generic client logos.

## Design system

- **Color roles:** ink `#141414`, paper `#F4F1E8`, signal lime `#D7FF4A`, ultraviolet `#6548E8`, muted gray `#76766F`; validate contrast for every text pairing.
- **Typography:** variable display face for headlines, neutral sans for reading, monospace for metadata; use system fallbacks and avoid loading-blocking font dependencies.
- **Components:** wordmark, primary/quiet buttons, project index cards, service accordions, article rows, metadata chips, inquiry forms, status banners and admin tables.

## Sitemap and flows

```mermaid
flowchart TD
  Home --> Services --> ServiceDetail
  Home --> Work --> CaseStudy --> Gallery
  Home --> Team
  Home --> Journal --> Article
  ServiceDetail --> Brief
  CaseStudy --> Brief
  Brief --> InquiryConfirmation
  Home --> Consultation --> SlotRequest
  StaffLogin --> CMS --> Publish
  StaffLogin --> LeadInbox --> Assign --> UpdateStatus
```

## Page layouts

- **Home:** animated typographic statement, capabilities, selected permitted work, approach, team preview, article feature and contact CTA.
- **Services:** editorial index; detail pages explain scope, deliverables and inquiry CTA.
- **Work/case study:** project context, verified role/scope, image gallery, no fabricated metrics.
- **Team/journal:** profile cards and accessible article reading layout.
- **Contact/brief:** progressive sections for contact, goals, service interests, budget/timing and optional attachment (only when secure upload is implemented).
- **Consultation:** available slots in property-local style timestamps with timezone stated; request is not represented as confirmed until staff confirm.
- **Admin:** clear separation between content publishing, lead inbox and consultation schedule.

## Responsive and motion behavior

Desktop uses wide editorial grids; tablet collapses project grids; phone uses one-column cards and short navigation. Scroll reveals and transitions are subtle, never required for meaning. Honor `prefers-reduced-motion`; avoid cursor effects on touch and retain standard pointer behavior.

## Accessibility and interaction

Keyboard-operable menus and galleries, visible focus, descriptive alt text, headings in order, labels/errors linked to inputs, live success/error status, no color-only status, skip link, adequate contrast and no auto-playing audio/video.
