-- CreateTable
CREATE TABLE "HealthcareReceptionist" (
    "staffUserId" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HealthcareReceptionist_pkey" PRIMARY KEY ("staffUserId")
);

-- AddForeignKey
ALTER TABLE "HealthcareReceptionist" ADD CONSTRAINT "HealthcareReceptionist_staffUserId_fkey" FOREIGN KEY ("staffUserId") REFERENCES "StaffUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;
