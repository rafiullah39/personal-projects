# Database Design — Health Beyond Limits

Prisma entities: `HealthcareDepartment`, `HealthcareService`, `HealthcareDoctor`, `HealthcareAvailabilitySlot`, `HealthcarePatient`, `HealthcarePatientSession`, `HealthcareAppointment`, `HealthcareInquiry`, `HealthcareReceptionist`.

- Directory records have publication/active flags; public indexes cover those flags and sort order.
- Doctors belong to a department and can have an optional unique mapping to a `StaffUser`. Services belong to departments. Availability belongs to one doctor and has start/end, timezone and active state; overlapping availability for one doctor is rejected by the API.
- Patient account stores id, normalized unique email, scrypt password hash, display name, optional phone, active flag and timestamps. No health data.
- Patient session stores unique SHA-256 token hash, patient FK, expiration and creation time; cascade on patient deletion.
- Appointment stores patient FK, doctor FK, slot FK, status enum (`REQUESTED`, `CONFIRMED`, `REJECTED`, `CANCELLED`, `COMPLETED`), timestamps and no clinical notes. Slot claims and state transitions use transactions to prevent simultaneous booking and release a slot after cancellation/rejection.
- Inquiry stores minimum contact fields and bounded general message; explicitly warn not to send health information.
- Receptionist assignment links an active `MANAGER` staff user with a display name; generic manager status does not by itself grant access to patient appointment queues. Doctors mapped to staff accounts are barred from the broader receptionist queue.

Use foreign keys, indexes on doctor/time/status, patient/time, and email; migration-based rollout with backups. Clinical records and audit-event storage do not exist in this system. Define account deletion/anonymization and jurisdiction-specific retention before production; access logs must not contain patient messages.

```mermaid
erDiagram
  HEALTHCARE_DEPARTMENT ||--o{ HEALTHCARE_SERVICE : groups
  HEALTHCARE_DEPARTMENT ||--o{ HEALTHCARE_DOCTOR : includes
  STAFF_USER ||--o| HEALTHCARE_DOCTOR : maps
  STAFF_USER ||--o| HEALTHCARE_RECEPTIONIST : grants
  HEALTHCARE_DOCTOR ||--o{ HEALTHCARE_AVAILABILITY_SLOT : offers
  HEALTHCARE_PATIENT ||--o{ HEALTHCARE_PATIENT_SESSION : owns
  HEALTHCARE_PATIENT ||--o{ HEALTHCARE_APPOINTMENT : requests
  HEALTHCARE_DOCTOR ||--o{ HEALTHCARE_APPOINTMENT : attends
  HEALTHCARE_AVAILABILITY_SLOT ||--o{ HEALTHCARE_APPOINTMENT : reserves
```
