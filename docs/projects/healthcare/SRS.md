# Software Requirements — Health Beyond Limits

## Overview and roles
Vite public site and patient portal; NestJS API; PostgreSQL/Prisma. Roles: unauthenticated visitor, patient, receptionist/clinic manager, doctor, administrator. Staff authentication uses existing scoped staff sessions; patient sessions are separately scoped.

## Functional requirements
- HBL-FR-01: list only active, public departments, services and doctors.
- HBL-FR-02: return open future availability without patient-identifying data.
- HBL-FR-03: create a patient account with normalized email and a strong password hash.
- HBL-FR-04: allow an authenticated patient to request an unoccupied available slot.
- HBL-FR-05: expose a patient's history only to that patient.
- HBL-FR-06: permit receptionist/admin to confirm, reject, cancel or reschedule requests.
- HBL-FR-07: restrict doctor schedule to appointments assigned to the authenticated doctor.
- HBL-FR-08: restrict clinic directory and staff setup CRUD to administrators.
- HBL-FR-09: accept general inquiries without collecting health information.

## Non-functional requirements
- HBL-NFR-01 privacy: collect no medical record, diagnosis or free-form clinical note.
- HBL-NFR-02 security: hash passwords and session tokens; never return password hashes or raw tokens except at login.
- HBL-NFR-03 integrity: transactionally reserve appointment slots and enforce unique active booking per slot.
- HBL-NFR-04 availability: public content remains usable on mobile and keyboard.
- HBL-NFR-05 observability: redact credentials, session tokens and patient data from logs.

## Constraints, assumptions and dependencies
NestJS, Prisma, PostgreSQL, Vite, existing session/rate-limit infrastructure. Clinic identity, clinicians, opening hours, legal notices, notification provider and production hosting must be verified before launch. This is scheduling software, not a medical system.

## Validation and errors
Normalize emails; enforce valid email/password minimum, bounded names and phone; reject past/unpublished/foreign slots; return 400 validation, 401 unauthenticated, 403 unauthorized role, 404 absent/foreign private item, 409 slot conflict, 429 throttled. Do not reveal whether a private patient account exists during password reset (if later added).
