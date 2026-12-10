# Product Requirements — Health Beyond Limits

## Vision and goals
A calm, trustworthy clinic website backed by private, role-aware scheduling. Primary goals: discover services and doctors; request an available time; securely review and manage one's own requests; let receptionists and doctors manage appropriate queues.

## Personas and journeys
- Visitor: browse departments/services and verified doctor profiles → inspect available times → register/sign in → request appointment.
- Patient: sign in → review own appointment history → cancel or request a reschedule; no other patient data is visible.
- Receptionist: review requests → confirm, reject or offer a different time → update status.
- Doctor: view only assigned appointment schedule and update visit status; no clinical notes are collected.
- Administrator: manage clinic directory, staff roles, doctors, services, availability and appointments.

## MVP features
Public clinic profile, departments, services, doctor profiles, published availability; minimal patient account; appointment request and status/history; receptionist and doctor queues; administrator CRUD; contact inquiry; validation, ownership checks and audit events.

## Non-functional requirements
Private data must not appear in public endpoints or logs. Enforce TLS in deployment, strong password hashing, opaque hashed session tokens, rate limits, role/ownership checks, data minimization, keyboard usability, responsive layout and reduced motion.

## Future / out of scope
Email/SMS notifications after provider configuration, calendar integrations, payments, insurance, telemedicine, patient medical records, diagnoses and advice are excluded.

## Acceptance
Only an authenticated owner can read patient history; a doctor sees only assigned appointments; receptionist/admin actions are role-checked; double booking is transactionally prevented; requests remain visibly `REQUESTED` until staff confirmation; public APIs expose no appointment details.
