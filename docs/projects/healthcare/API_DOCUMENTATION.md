# API Documentation — Health Beyond Limits

Base path `/api/healthcare`. JSON requests, class-validator responses; private routes require bearer session credentials.

| Method/path | Access | Purpose |
|---|---|---|
| GET `/departments`, `/services`, `/doctors` | public | Published directory |
| GET `/doctors/:slug/availability` | public | Open future slot ids/times only |
| POST `/patients/register` | public, throttled | Create minimal account |
| POST `/patients/login` | public, throttled | Issue patient session |
| POST `/patients/logout` | patient | Revoke the current hashed session |
| POST `/appointments` | patient | Request a slot; returns `REQUESTED` |
| GET `/patients/me/appointments` | patient | Own appointment history |
| PATCH `/patients/me/appointments/:id/cancel` | owner | Cancel own eligible request |
| GET `/doctor/appointments` | assigned doctor | Own schedule only |
| GET/PATCH `/staff/appointments` | receptionist/admin | Queue/status and reschedule |
| GET `/staff/availability` | assigned receptionist/admin | Safe list of future open times |
| CRUD `/admin/departments`, `/services`, `/doctors`, `/availability` | admin | Manage published clinic directory |
| POST/GET/DELETE `/admin/receptionists` | admin | Grant or remove appointment queue access |
| POST `/inquiries` | public, throttled | General inquiry; no medical details |

Appointment example: `{ "slotId": "opaque-slot-id" }`. Response contains `id`, `status: REQUESTED`, `createdAt`, doctor name/credentials, and slot times. Never return other patient data. Errors: 400 invalid payload, 401 missing/expired session, 403 role/scope denial, 404 absent or non-owned record, 409 occupied/overlapping slot or state conflict, 429 rate limit. A manager account must be explicitly assigned as a receptionist to view patient appointment queues. Doctors linked to a staff identity can only read their assigned schedules.

```mermaid
sequenceDiagram
  participant P as Patient app
  participant A as Healthcare API
  participant DB as PostgreSQL
  P->>A: POST /appointments {slotId} + patient bearer session
  A->>A: Resolve hashed session to patient id
  A->>DB: Serializable transaction claims open slot
  A->>DB: Insert REQUESTED appointment without medical notes
  DB-->>A: Appointment, clinician and time
  A-->>P: REQUESTED status
  Note over P,A: Staff confirms before the visit is booked
```
