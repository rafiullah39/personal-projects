# UI/UX Specification — Health Beyond Limits

## Visual direction
Calm, clear, non-alarmist healthcare identity; no fabricated clinician endorsements, patient testimonials or clinical claims. Provisional palette: deep evergreen `#163f3a`, muted teal `#5e9b8f`, pale mint `#e8f3ee`, warm white `#fbfaf6`, ink `#20302d`, alert amber `#9b5b22`. Verify contrast at 4.5:1 for ordinary text.

## Type and components
Use a highly legible sans-serif for interface and body, restrained serif for editorial headings. Shared spacing scale, strong focus rings, buttons, cards, labels, errors, status chips and confirmation dialogs. Status must be text plus color.

## Navigation and pages
Public: Home, Services/Departments, Doctors, Doctor profile/availability, About, Contact, Sign in/Create account. Patient: Dashboard, Appointments, Profile, Sign out. Staff portals are visibly separate; administrator setup and doctor schedule are role-specific.

## Responsive and interaction
Mobile-first appointment selection with explicit timezone and confirmation summary. Never imply a request is confirmed until server response says so. Loading, empty, validation, conflict, success and server error states are required. Reduced-motion preference disables decorative transitions.

## Accessibility
Semantic headings/landmarks, associated labels, keyboard-operable slot selection, announced form results, visible focus, meaningful image alt text, no color-only status, adequate contrast, zoom/reflow and reduced motion. Avoid autoplay and simulated medical imagery.

## Sitemap and wireframe
```mermaid
flowchart TD
  H[Home] --> D[Departments and services]
  H --> T[Clinician directory]
  T --> P[Clinician availability]
  P --> A[Appointment request]
  A --> L[Patient sign-in or registration]
  L --> M[Private patient dashboard]
  M --> X[History / cancellation]
  H --> C[General inquiry]
  W[Staff sign-in] --> R[Reception queue]
  W --> Q[Assigned doctor schedule]
  W --> AD[Admin directory / availability]
```

```text
[Brand]        Care / Team / Approach                Patient sign-in
[Editorial care statement + actions]    [Original calm garden study]
[Department and service rows]
[Verified clinician profiles and appointment actions]
[Approach and general inquiry form]
```
On mobile, the hero and illustration stack vertically and appointment controls fill the available width. Time zones and request/confirmation status remain explicit.
