# Shared Design System

## Shared foundations
Each app owns its typography, palette, imagery, composition, page structure and interaction tone. Shared guidance covers implementation quality, not identical appearance: semantic HTML, consistent focus visibility, readable contrast, responsive reflow, reduced-motion support, explicit states and labels that describe real actions.

## Tokens and components
Define colors, spacing, type sizes and component rules inside each product stylesheet unless a real cross-product UI package becomes necessary. Do not create a single shared theme that homogenizes restaurant, property, retail, clinic, campus, hospitality, agency, automotive, architecture and portfolio experiences.

## Quality checklist
- Contrast at least WCAG AA for text; do not use color alone for status.
- Visible keyboard focus and associated form labels.
- Mobile controls remain operable at narrow widths and zoom.
- Honor `prefers-reduced-motion`.
- Images have meaningful alt text; decorative illustrations use empty alt or `aria-hidden`.
- Loading, empty, success, validation, conflict and service-error states are explicit.
- Use authentic, licensed material only; clearly identify original placeholders and avoid invented clients/medical claims.
