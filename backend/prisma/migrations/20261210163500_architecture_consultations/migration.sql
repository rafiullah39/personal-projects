-- AlterTable
ALTER TABLE "ArchitectureInquiry" ADD COLUMN     "consultationSlotId" TEXT;

-- CreateTable
CREATE TABLE "ArchitectureConsultationSlot" (
    "id" TEXT NOT NULL,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "timezone" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ArchitectureConsultationSlot_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ArchitectureConsultationSlot_active_startsAt_idx" ON "ArchitectureConsultationSlot"("active", "startsAt");

-- CreateIndex
CREATE UNIQUE INDEX "ArchitectureConsultationSlot_startsAt_endsAt_key" ON "ArchitectureConsultationSlot"("startsAt", "endsAt");

-- CreateIndex
CREATE UNIQUE INDEX "ArchitectureInquiry_consultationSlotId_key" ON "ArchitectureInquiry"("consultationSlotId");

-- AddForeignKey
ALTER TABLE "ArchitectureInquiry" ADD CONSTRAINT "ArchitectureInquiry_consultationSlotId_fkey" FOREIGN KEY ("consultationSlotId") REFERENCES "ArchitectureConsultationSlot"("id") ON DELETE SET NULL ON UPDATE CASCADE;

