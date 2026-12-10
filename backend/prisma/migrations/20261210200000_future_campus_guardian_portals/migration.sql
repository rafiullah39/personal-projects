-- CreateTable
CREATE TABLE "EducationGuardian" (
    "id" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EducationGuardian_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EducationStudentGuardian" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "guardianId" TEXT NOT NULL,
    "relationship" TEXT NOT NULL DEFAULT 'GUARDIAN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EducationStudentGuardian_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EducationGuardianSession" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "guardianId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EducationGuardianSession_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "EducationGuardian_email_key" ON "EducationGuardian"("email");

-- CreateIndex
CREATE INDEX "EducationStudentGuardian_guardianId_studentId_idx" ON "EducationStudentGuardian"("guardianId", "studentId");

-- CreateIndex
CREATE UNIQUE INDEX "EducationStudentGuardian_studentId_guardianId_key" ON "EducationStudentGuardian"("studentId", "guardianId");

-- CreateIndex
CREATE UNIQUE INDEX "EducationGuardianSession_tokenHash_key" ON "EducationGuardianSession"("tokenHash");

-- CreateIndex
CREATE INDEX "EducationGuardianSession_guardianId_expiresAt_idx" ON "EducationGuardianSession"("guardianId", "expiresAt");

-- AddForeignKey
ALTER TABLE "EducationStudentGuardian" ADD CONSTRAINT "EducationStudentGuardian_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "EducationStudent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EducationStudentGuardian" ADD CONSTRAINT "EducationStudentGuardian_guardianId_fkey" FOREIGN KEY ("guardianId") REFERENCES "EducationGuardian"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EducationGuardianSession" ADD CONSTRAINT "EducationGuardianSession_guardianId_fkey" FOREIGN KEY ("guardianId") REFERENCES "EducationGuardian"("id") ON DELETE CASCADE ON UPDATE CASCADE;

