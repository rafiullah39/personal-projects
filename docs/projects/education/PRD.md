# Future Campus — product requirements

## Vision and goals
A trustworthy education platform that guides a family from program discovery to application and, after institutional onboarding, supports student services. Goals: clear public information; complete and trackable admissions; privacy-protected student/guardian records; staff workflows for courses, faculty, attendance, notices, events and fee ledgers; reliable audit history.

## Personas and journeys
- **Applicant/guardian:** browse programs and faculty → review requirements → submit an application → retain a private tracking credential → check its status.
- **Student:** sign in → see enrolled courses, attendance summary, notices, invoices, payments and receipts.
- **Faculty:** sign in → see assigned classes → record and correct attendance with history.
- **Admissions/finance staff:** review applications; record decisions with reason; create learners from approved applications; issue invoices and record offline payments.
- **Administrator:** configure sessions/programs, users and access; review audit/reporting data.

## MVP requirements
Public home, programs/course detail, faculty, admission guide, application, status lookup, events/notices, contact. Role-aware student/guardian, faculty and admin portals. Courses, sessions, applications and decisions; student/guardian profiles and enrollment; attendance; fee invoices/payments/receipts; public notices/events; reports. Explicit empty/loading/error/success states, validated forms, responsive layouts and server-enforced permissions. Important academic and financial changes create audit entries.

## Non-functional and scope
Protect minors' personal records; collect minimum data; use secure sessions/password hashing; private records require authorization; prevent cross-student reads; log sensitive changes without storing passwords or payment secrets; accessibility target WCAG 2.2 AA; mobile support; transactional fee ledger; UTC timestamps with institution timezone for dates. MVP does not include online card processing, real SIS/ERP integration, biometric attendance, gradebook, or automatic admission scoring.

## Acceptance criteria
1. Applicants can submit valid applications and retrieve status only with their private tracking credential.
2. Unauthorized callers cannot enumerate applications or read student records.
3. Authorized staff can review and decide applications with an audit record.
4. Student views only their linked enrollments, attendance, notices and invoices.
5. Faculty can record attendance only for assigned classes; edits retain actor/time history.
6. Finance can issue an invoice and record a payment no greater than its balance; receipt/ledger totals reconcile.
7. Admin workflows and public empty states work at desktop/mobile widths; API and real-browser tests pass before milestones are marked verified.
