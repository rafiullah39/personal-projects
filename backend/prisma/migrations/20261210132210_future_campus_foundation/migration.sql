-- CreateEnum
CREATE TYPE "EducationApplicationStatus" AS ENUM ('SUBMITTED', 'IN_REVIEW', 'ACCEPTED', 'WAITLISTED', 'REJECTED', 'WITHDRAWN');

-- CreateEnum
CREATE TYPE "EducationEnrollmentStatus" AS ENUM ('ACTIVE', 'COMPLETED', 'WITHDRAWN');

-- CreateEnum
CREATE TYPE "EducationAttendanceStatus" AS ENUM ('PRESENT', 'ABSENT', 'LATE', 'EXCUSED');

-- CreateEnum
CREATE TYPE "EducationInvoiceStatus" AS ENUM ('OPEN', 'PARTIALLY_PAID', 'PAID', 'VOID');

-- CreateEnum
CREATE TYPE "EducationNoticeAudience" AS ENUM ('PUBLIC', 'AUTHENTICATED', 'STUDENTS', 'GUARDIANS', 'FACULTY');

-- CreateTable
CREATE TABLE "EducationAcademicSession" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EducationAcademicSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EducationCourse" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "duration" TEXT NOT NULL,
    "eligibility" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT false,
    "sessionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EducationCourse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EducationFaculty" (
    "id" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "biography" TEXT NOT NULL,
    "email" TEXT,
    "photoUrl" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EducationFaculty_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EducationApplication" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "trackerHash" TEXT NOT NULL,
    "applicantName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "guardianName" TEXT,
    "guardianEmail" TEXT,
    "dateOfBirth" TIMESTAMP(3),
    "courseId" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "status" "EducationApplicationStatus" NOT NULL DEFAULT 'SUBMITTED',
    "decisionReason" TEXT,
    "decidedBy" TEXT,
    "decidedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EducationApplication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EducationStudent" (
    "id" TEXT NOT NULL,
    "studentNumber" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "guardianName" TEXT,
    "guardianEmail" TEXT,
    "passwordHash" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "sessionId" TEXT NOT NULL,
    "applicationId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EducationStudent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EducationStudentSession" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EducationStudentSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EducationEnrollment" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "status" "EducationEnrollmentStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EducationEnrollment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EducationClass" (
    "id" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "facultyId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EducationClass_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EducationAttendance" (
    "id" TEXT NOT NULL,
    "classId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "status" "EducationAttendanceStatus" NOT NULL,
    "recordedBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EducationAttendance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EducationFeeInvoice" (
    "id" TEXT NOT NULL,
    "invoiceNumber" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "totalMinor" INTEGER NOT NULL,
    "paidMinor" INTEGER NOT NULL DEFAULT 0,
    "dueDate" TIMESTAMP(3) NOT NULL,
    "status" "EducationInvoiceStatus" NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EducationFeeInvoice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EducationFeeLine" (
    "id" TEXT NOT NULL,
    "invoiceId" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "amountMinor" INTEGER NOT NULL,

    CONSTRAINT "EducationFeeLine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EducationFeePayment" (
    "id" TEXT NOT NULL,
    "invoiceId" TEXT NOT NULL,
    "amountMinor" INTEGER NOT NULL,
    "method" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "recordedBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EducationFeePayment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EducationNotice" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "audience" "EducationNoticeAudience" NOT NULL DEFAULT 'PUBLIC',
    "published" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EducationNotice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EducationEvent" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EducationEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EducationAuditLog" (
    "id" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "actorRole" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "summary" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EducationAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "EducationAcademicSession_name_key" ON "EducationAcademicSession"("name");

-- CreateIndex
CREATE UNIQUE INDEX "EducationCourse_slug_key" ON "EducationCourse"("slug");

-- CreateIndex
CREATE INDEX "EducationCourse_active_sessionId_idx" ON "EducationCourse"("active", "sessionId");

-- CreateIndex
CREATE INDEX "EducationFaculty_active_fullName_idx" ON "EducationFaculty"("active", "fullName");

-- CreateIndex
CREATE UNIQUE INDEX "EducationApplication_reference_key" ON "EducationApplication"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "EducationApplication_trackerHash_key" ON "EducationApplication"("trackerHash");

-- CreateIndex
CREATE INDEX "EducationApplication_status_createdAt_idx" ON "EducationApplication"("status", "createdAt");

-- CreateIndex
CREATE INDEX "EducationApplication_email_createdAt_idx" ON "EducationApplication"("email", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "EducationStudent_studentNumber_key" ON "EducationStudent"("studentNumber");

-- CreateIndex
CREATE UNIQUE INDEX "EducationStudent_email_key" ON "EducationStudent"("email");

-- CreateIndex
CREATE UNIQUE INDEX "EducationStudent_applicationId_key" ON "EducationStudent"("applicationId");

-- CreateIndex
CREATE INDEX "EducationStudent_sessionId_active_idx" ON "EducationStudent"("sessionId", "active");

-- CreateIndex
CREATE UNIQUE INDEX "EducationStudentSession_tokenHash_key" ON "EducationStudentSession"("tokenHash");

-- CreateIndex
CREATE INDEX "EducationStudentSession_studentId_expiresAt_idx" ON "EducationStudentSession"("studentId", "expiresAt");

-- CreateIndex
CREATE INDEX "EducationEnrollment_studentId_status_idx" ON "EducationEnrollment"("studentId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "EducationEnrollment_studentId_courseId_sessionId_key" ON "EducationEnrollment"("studentId", "courseId", "sessionId");

-- CreateIndex
CREATE UNIQUE INDEX "EducationClass_courseId_label_key" ON "EducationClass"("courseId", "label");

-- CreateIndex
CREATE INDEX "EducationAttendance_studentId_date_idx" ON "EducationAttendance"("studentId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "EducationAttendance_classId_studentId_date_key" ON "EducationAttendance"("classId", "studentId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "EducationFeeInvoice_invoiceNumber_key" ON "EducationFeeInvoice"("invoiceNumber");

-- CreateIndex
CREATE INDEX "EducationFeeInvoice_studentId_dueDate_idx" ON "EducationFeeInvoice"("studentId", "dueDate");

-- CreateIndex
CREATE UNIQUE INDEX "EducationFeePayment_reference_key" ON "EducationFeePayment"("reference");

-- CreateIndex
CREATE INDEX "EducationFeePayment_invoiceId_createdAt_idx" ON "EducationFeePayment"("invoiceId", "createdAt");

-- CreateIndex
CREATE INDEX "EducationNotice_published_audience_publishedAt_idx" ON "EducationNotice"("published", "audience", "publishedAt");

-- CreateIndex
CREATE INDEX "EducationEvent_published_startsAt_idx" ON "EducationEvent"("published", "startsAt");

-- CreateIndex
CREATE INDEX "EducationAuditLog_entityType_entityId_createdAt_idx" ON "EducationAuditLog"("entityType", "entityId", "createdAt");

-- CreateIndex
CREATE INDEX "EducationAuditLog_actorId_createdAt_idx" ON "EducationAuditLog"("actorId", "createdAt");

-- AddForeignKey
ALTER TABLE "EducationCourse" ADD CONSTRAINT "EducationCourse_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "EducationAcademicSession"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EducationApplication" ADD CONSTRAINT "EducationApplication_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "EducationCourse"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EducationApplication" ADD CONSTRAINT "EducationApplication_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "EducationAcademicSession"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EducationStudent" ADD CONSTRAINT "EducationStudent_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "EducationAcademicSession"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EducationStudent" ADD CONSTRAINT "EducationStudent_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "EducationApplication"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EducationStudentSession" ADD CONSTRAINT "EducationStudentSession_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "EducationStudent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EducationEnrollment" ADD CONSTRAINT "EducationEnrollment_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "EducationStudent"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EducationEnrollment" ADD CONSTRAINT "EducationEnrollment_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "EducationCourse"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EducationEnrollment" ADD CONSTRAINT "EducationEnrollment_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "EducationAcademicSession"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EducationClass" ADD CONSTRAINT "EducationClass_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "EducationCourse"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EducationClass" ADD CONSTRAINT "EducationClass_facultyId_fkey" FOREIGN KEY ("facultyId") REFERENCES "EducationFaculty"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EducationAttendance" ADD CONSTRAINT "EducationAttendance_classId_fkey" FOREIGN KEY ("classId") REFERENCES "EducationClass"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EducationAttendance" ADD CONSTRAINT "EducationAttendance_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "EducationStudent"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EducationFeeInvoice" ADD CONSTRAINT "EducationFeeInvoice_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "EducationStudent"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EducationFeeLine" ADD CONSTRAINT "EducationFeeLine_invoiceId_fkey" FOREIGN KEY ("invoiceId") REFERENCES "EducationFeeInvoice"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EducationFeePayment" ADD CONSTRAINT "EducationFeePayment_invoiceId_fkey" FOREIGN KEY ("invoiceId") REFERENCES "EducationFeeInvoice"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
