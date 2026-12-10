-- CreateTable
CREATE TABLE "ArchitectureProject" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "clientName" TEXT,
    "location" TEXT,
    "completionYear" INTEGER,
    "areaSqM" DECIMAL(10,2),
    "summary" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "materials" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "specifications" JSONB NOT NULL,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "archivedAt" TIMESTAMP(3),
    "seoTitle" TEXT,
    "seoDescription" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ArchitectureProject_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ArchitectureImage" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "alt" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ArchitectureImage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ArchitectureService" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ArchitectureService_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ArchitectureTeamMember" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "biography" TEXT NOT NULL,
    "portraitUrl" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ArchitectureTeamMember_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ArchitectureInquiry" (
    "id" TEXT NOT NULL,
    "projectId" TEXT,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "projectType" TEXT NOT NULL,
    "inquiryType" TEXT NOT NULL DEFAULT 'QUOTE',
    "message" TEXT NOT NULL,
    "budgetRange" TEXT,
    "timeframe" TEXT,
    "preferredAt" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "assignedStaffId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ArchitectureInquiry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ArchitectureProject_slug_key" ON "ArchitectureProject"("slug");

-- CreateIndex
CREATE INDEX "ArchitectureProject_published_archivedAt_category_completio_idx" ON "ArchitectureProject"("published", "archivedAt", "category", "completionYear");

-- CreateIndex
CREATE INDEX "ArchitectureProject_featured_published_idx" ON "ArchitectureProject"("featured", "published");

-- CreateIndex
CREATE INDEX "ArchitectureImage_projectId_visible_sortOrder_idx" ON "ArchitectureImage"("projectId", "visible", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "ArchitectureService_slug_key" ON "ArchitectureService"("slug");

-- CreateIndex
CREATE INDEX "ArchitectureService_published_sortOrder_idx" ON "ArchitectureService"("published", "sortOrder");

-- CreateIndex
CREATE INDEX "ArchitectureTeamMember_published_sortOrder_idx" ON "ArchitectureTeamMember"("published", "sortOrder");

-- CreateIndex
CREATE INDEX "ArchitectureInquiry_status_createdAt_idx" ON "ArchitectureInquiry"("status", "createdAt");

-- CreateIndex
CREATE INDEX "ArchitectureInquiry_assignedStaffId_status_idx" ON "ArchitectureInquiry"("assignedStaffId", "status");

-- AddForeignKey
ALTER TABLE "ArchitectureImage" ADD CONSTRAINT "ArchitectureImage_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "ArchitectureProject"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ArchitectureInquiry" ADD CONSTRAINT "ArchitectureInquiry_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "ArchitectureProject"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ArchitectureInquiry" ADD CONSTRAINT "ArchitectureInquiry_assignedStaffId_fkey" FOREIGN KEY ("assignedStaffId") REFERENCES "StaffUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;
