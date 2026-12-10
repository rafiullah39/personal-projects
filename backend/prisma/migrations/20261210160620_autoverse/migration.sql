-- CreateTable
CREATE TABLE "AutomotiveVehicle" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "make" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "trim" TEXT,
    "modelYear" INTEGER NOT NULL,
    "category" TEXT NOT NULL,
    "price" DECIMAL(12,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "description" TEXT NOT NULL,
    "specifications" JSONB NOT NULL,
    "colors" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "stockCount" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'AVAILABLE',
    "published" BOOLEAN NOT NULL DEFAULT false,
    "archivedAt" TIMESTAMP(3),
    "seoTitle" TEXT,
    "seoDescription" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AutomotiveVehicle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AutomotiveVehicleImage" (
    "id" TEXT NOT NULL,
    "vehicleId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "alt" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AutomotiveVehicleImage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AutomotiveInquiry" (
    "id" TEXT NOT NULL,
    "vehicleId" TEXT,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "message" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "assignedStaffId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AutomotiveInquiry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AutomotiveTestDrive" (
    "id" TEXT NOT NULL,
    "vehicleId" TEXT,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "preferredAt" TIMESTAMP(3) NOT NULL,
    "message" TEXT,
    "status" TEXT NOT NULL DEFAULT 'REQUESTED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AutomotiveTestDrive_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AutomotiveVehicle_slug_key" ON "AutomotiveVehicle"("slug");

-- CreateIndex
CREATE INDEX "AutomotiveVehicle_published_archivedAt_category_price_idx" ON "AutomotiveVehicle"("published", "archivedAt", "category", "price");

-- CreateIndex
CREATE INDEX "AutomotiveVehicle_make_model_modelYear_idx" ON "AutomotiveVehicle"("make", "model", "modelYear");

-- CreateIndex
CREATE INDEX "AutomotiveVehicleImage_vehicleId_visible_sortOrder_idx" ON "AutomotiveVehicleImage"("vehicleId", "visible", "sortOrder");

-- CreateIndex
CREATE INDEX "AutomotiveInquiry_status_createdAt_idx" ON "AutomotiveInquiry"("status", "createdAt");

-- CreateIndex
CREATE INDEX "AutomotiveInquiry_assignedStaffId_status_idx" ON "AutomotiveInquiry"("assignedStaffId", "status");

-- CreateIndex
CREATE INDEX "AutomotiveTestDrive_status_preferredAt_idx" ON "AutomotiveTestDrive"("status", "preferredAt");

-- AddForeignKey
ALTER TABLE "AutomotiveVehicleImage" ADD CONSTRAINT "AutomotiveVehicleImage_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "AutomotiveVehicle"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AutomotiveInquiry" ADD CONSTRAINT "AutomotiveInquiry_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "AutomotiveVehicle"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AutomotiveInquiry" ADD CONSTRAINT "AutomotiveInquiry_assignedStaffId_fkey" FOREIGN KEY ("assignedStaffId") REFERENCES "StaffUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AutomotiveTestDrive" ADD CONSTRAINT "AutomotiveTestDrive_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "AutomotiveVehicle"("id") ON DELETE SET NULL ON UPDATE CASCADE;
