-- CreateEnum
CREATE TYPE "HealthcareAppointmentStatus" AS ENUM ('REQUESTED', 'CONFIRMED', 'REJECTED', 'CANCELLED', 'COMPLETED');

-- CreateTable
CREATE TABLE "HealthcareDepartment" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HealthcareDepartment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HealthcareService" (
    "id" TEXT NOT NULL,
    "departmentId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HealthcareService_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HealthcareDoctor" (
    "id" TEXT NOT NULL,
    "staffUserId" TEXT,
    "departmentId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "credentials" TEXT NOT NULL,
    "biography" TEXT NOT NULL,
    "portraitUrl" TEXT,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HealthcareDoctor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HealthcarePatient" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HealthcarePatient_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HealthcarePatientSession" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HealthcarePatientSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HealthcareAvailabilitySlot" (
    "id" TEXT NOT NULL,
    "doctorId" TEXT NOT NULL,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "timezone" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HealthcareAvailabilitySlot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HealthcareAppointment" (
    "id" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "doctorId" TEXT NOT NULL,
    "slotId" TEXT NOT NULL,
    "status" "HealthcareAppointmentStatus" NOT NULL DEFAULT 'REQUESTED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HealthcareAppointment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HealthcareInquiry" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HealthcareInquiry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "HealthcareDepartment_name_key" ON "HealthcareDepartment"("name");

-- CreateIndex
CREATE UNIQUE INDEX "HealthcareDepartment_slug_key" ON "HealthcareDepartment"("slug");

-- CreateIndex
CREATE INDEX "HealthcareDepartment_published_sortOrder_idx" ON "HealthcareDepartment"("published", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "HealthcareService_slug_key" ON "HealthcareService"("slug");

-- CreateIndex
CREATE INDEX "HealthcareService_departmentId_published_sortOrder_idx" ON "HealthcareService"("departmentId", "published", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "HealthcareDoctor_staffUserId_key" ON "HealthcareDoctor"("staffUserId");

-- CreateIndex
CREATE UNIQUE INDEX "HealthcareDoctor_slug_key" ON "HealthcareDoctor"("slug");

-- CreateIndex
CREATE INDEX "HealthcareDoctor_departmentId_published_idx" ON "HealthcareDoctor"("departmentId", "published");

-- CreateIndex
CREATE UNIQUE INDEX "HealthcarePatient_email_key" ON "HealthcarePatient"("email");

-- CreateIndex
CREATE UNIQUE INDEX "HealthcarePatientSession_tokenHash_key" ON "HealthcarePatientSession"("tokenHash");

-- CreateIndex
CREATE INDEX "HealthcarePatientSession_patientId_expiresAt_idx" ON "HealthcarePatientSession"("patientId", "expiresAt");

-- CreateIndex
CREATE INDEX "HealthcareAvailabilitySlot_doctorId_active_startsAt_idx" ON "HealthcareAvailabilitySlot"("doctorId", "active", "startsAt");

-- CreateIndex
CREATE UNIQUE INDEX "HealthcareAvailabilitySlot_doctorId_startsAt_endsAt_key" ON "HealthcareAvailabilitySlot"("doctorId", "startsAt", "endsAt");

-- CreateIndex
CREATE INDEX "HealthcareAppointment_patientId_createdAt_idx" ON "HealthcareAppointment"("patientId", "createdAt");

-- CreateIndex
CREATE INDEX "HealthcareAppointment_doctorId_status_createdAt_idx" ON "HealthcareAppointment"("doctorId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "HealthcareAppointment_slotId_status_idx" ON "HealthcareAppointment"("slotId", "status");

-- CreateIndex
CREATE INDEX "HealthcareInquiry_status_createdAt_idx" ON "HealthcareInquiry"("status", "createdAt");

-- AddForeignKey
ALTER TABLE "HealthcareService" ADD CONSTRAINT "HealthcareService_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "HealthcareDepartment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HealthcareDoctor" ADD CONSTRAINT "HealthcareDoctor_staffUserId_fkey" FOREIGN KEY ("staffUserId") REFERENCES "StaffUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HealthcareDoctor" ADD CONSTRAINT "HealthcareDoctor_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "HealthcareDepartment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HealthcarePatientSession" ADD CONSTRAINT "HealthcarePatientSession_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "HealthcarePatient"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HealthcareAvailabilitySlot" ADD CONSTRAINT "HealthcareAvailabilitySlot_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES "HealthcareDoctor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HealthcareAppointment" ADD CONSTRAINT "HealthcareAppointment_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "HealthcarePatient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HealthcareAppointment" ADD CONSTRAINT "HealthcareAppointment_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES "HealthcareDoctor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HealthcareAppointment" ADD CONSTRAINT "HealthcareAppointment_slotId_fkey" FOREIGN KEY ("slotId") REFERENCES "HealthcareAvailabilitySlot"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
