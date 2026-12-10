# Future Campus — UI/UX specification

## Direction and tokens
Warm white canvas, deep navy text, vivid ultramarine actions, leaf-green progress, amber deadline accents; institutional rather than childish. Use a readable sans-serif family with a compact display face for headings and tabular numerals for fees. Reusable tokens: 8 px spacing scale, 10 px card radius, 1 px neutral border, high-contrast focus ring. Avoid fabricated campus photos, testimonials, exam scores, or rankings; any illustrative visuals must be labeled.

## Information architecture
Public: Home → Programs → Course detail; Faculty; Admissions → Requirements → Application → Status; News & events; Contact. Authenticated: sign-in → role dashboard → courses/classes, attendance, notices, fee invoices/receipts, profile. Admin: overview → applications, students, programs/sessions, faculty, attendance, fees, notices/events, reports, audit.

## Page and interaction patterns
Homepage hero explains the learning approach, with direct program/admissions actions; program cards show real institution-provided duration/eligibility; details list requirements and next steps. Application uses a clear multi-section form with progress, save-after-submit reference, field-level validation, review summary and explicit success. Status displays only after credential validation. Portals prioritize next deadline, due balance, current notices and actionable empty states. Admin tables include search, filters, pagination, status history and confirmations for financial decisions.

## Responsive/accessibility
At 360–767 px, stack content, use full-width form controls, collapse navigation into an accessible menu, preserve table data in cards or horizontal scrolling with labels, and keep actions reachable. At tablet and desktop, use a side navigation in portals and bounded content widths. All operations keyboard accessible; proper headings, labels, errors via aria-describedby, live status announcements, focus restoration, non-color status cues, contrast WCAG AA, reduced-motion preference. Animation limited to admission progress and page transitions; no movement needed to understand information. Loading skeletons, no-data states, permission-denied state, retryable network errors and saved confirmations are specified.

Implemented interactions include program detail and application dialogs, one-time tracker display, student and guardian login panels, family summaries, administrator console and faculty attendance roster. Faculty uses a restricted staff workspace. A detailed axe/WCAG review remains pending.
