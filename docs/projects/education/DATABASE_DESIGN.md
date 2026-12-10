# Future Campus — database design

Planned entities (all IDs opaque, timestamps UTC): `EducationAcademicSession(id,name,startDate,endDate,active)`; `EducationCourse(id,slug,name,summary,description,duration,eligibility,active)`; `EducationFaculty(id,name,title,biography,photoKey,active,staffUserId?)`; `EducationApplication(id,reference,trackerHash,applicantName,email,guardianName?,status,sessionId,courseId,decisionReason?,decidedBy?,decidedAt?)`; `EducationStudent(id,studentNumber,fullName,email,guardianName?,guardianEmail?,passwordHash,active,sessionId,applicationId?)`; `EducationGuardian(id,fullName,email,passwordHash,active)`; `EducationStudentGuardian(studentId,guardianId,relationship)`; `EducationStudentSession(tokenHash,studentId,expiresAt)`; `EducationGuardianSession(tokenHash,guardianId,expiresAt)`; `EducationEnrollment(id,studentId,courseId,sessionId,status,unique student/course/session)`; `EducationClass(id,courseId,facultyId,sessionId,label)`; `EducationAttendance(id,classId,studentId,date,status,recordedBy,unique class/student/date)`; `EducationInvoice(id,studentId,invoiceNumber,currency,dueDate,status)`; `EducationInvoiceLine(id,invoiceId,description,amountMinor)`; `EducationPayment(id,invoiceId,amountMinor,method,reference,recordedBy,recordedAt)`; `EducationNotice(id,title,body,audience,publishedAt,expiresAt?)`; `EducationEvent(id,title,description,startsAt,endsAt,visibility)`; `EducationAuditLog(id,actorId,actorRole,entityType,entityId,action,summaryJson,createdAt)`; `EducationContactInquiry(id,name,email,subject,message,status,createdAt,updatedAt)`.

Foreign keys restrict destructive deletion of academic/financial history; catalog visibility is controlled by active flags. Unique constraints protect references, student numbers, invoice numbers, payment references, and enrollment/attendance keys. Index applications by status/created time, invoices by student/due date, attendance by class/date, notices by publication/audience. Money is integer minor units; never floating point. Payment records immutable; corrections use reversals with linked audit history. Retention, guardian consent, data access and deletion rules require institution policy before production. Migration strategy is additive, reviewed Prisma migration followed by backup and deployment; do not seed fake learners.

```mermaid
erDiagram
  SESSION ||--o{ APPLICATION : receives
  COURSE ||--o{ APPLICATION : selected
  SESSION ||--o{ STUDENT : enrolls
  STUDENT ||--o{ ENROLLMENT : has
  COURSE ||--o{ ENROLLMENT : offers
  COURSE ||--o{ CLASS : teaches
  FACULTY ||--o{ CLASS : leads
  CLASS ||--o{ ATTENDANCE : tracks
  STUDENT ||--o{ ATTENDANCE : attends
  STUDENT ||--o{ INVOICE : billed
  INVOICE ||--|{ INVOICE_LINE : contains
  INVOICE ||--o{ PAYMENT : settled_by
```
