-- AlterTable
ALTER TABLE "EducationFaculty" ADD COLUMN     "staffUserId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "EducationFaculty_staffUserId_key" ON "EducationFaculty"("staffUserId");

-- AddForeignKey
ALTER TABLE "EducationFaculty" ADD CONSTRAINT "EducationFaculty_staffUserId_fkey" FOREIGN KEY ("staffUserId") REFERENCES "StaffUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

