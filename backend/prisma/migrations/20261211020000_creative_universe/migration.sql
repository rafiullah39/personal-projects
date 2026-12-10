-- CreateTable
CREATE TABLE "AgencyProfile" (
    "id" TEXT NOT NULL DEFAULT 'creative-universe',
    "name" TEXT NOT NULL,
    "tagline" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "contactEmail" TEXT,
    "contactPhone" TEXT,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AgencyProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgencyService" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "deliverables" TEXT[],
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "seoTitle" TEXT,
    "seoDescription" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AgencyService_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgencyProject" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "clientName" TEXT,
    "sector" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "challenge" TEXT NOT NULL,
    "approach" TEXT NOT NULL,
    "outcome" TEXT,
    "role" TEXT,
    "permissionVerified" BOOLEAN NOT NULL DEFAULT false,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "seoTitle" TEXT,
    "seoDescription" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AgencyProject_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgencyProjectService" (
    "projectId" TEXT NOT NULL,
    "serviceId" TEXT NOT NULL,

    CONSTRAINT "AgencyProjectService_pkey" PRIMARY KEY ("projectId","serviceId")
);

-- CreateTable
CREATE TABLE "AgencyProjectImage" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "alt" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AgencyProjectImage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgencyTeamMember" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "biography" TEXT NOT NULL,
    "email" TEXT,
    "portraitUrl" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AgencyTeamMember_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgencyTestimonial" (
    "id" TEXT NOT NULL,
    "quote" TEXT NOT NULL,
    "speaker" TEXT NOT NULL,
    "title" TEXT,
    "organization" TEXT,
    "permissionVerified" BOOLEAN NOT NULL DEFAULT false,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AgencyTestimonial_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgencyArticle" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "authorName" TEXT,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" TIMESTAMP(3),
    "seoTitle" TEXT,
    "seoDescription" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AgencyArticle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgencyInquiry" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "company" TEXT,
    "subject" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "serviceInterest" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "budgetRange" TEXT,
    "timeframe" TEXT,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "assignedStaffId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AgencyInquiry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgencyProjectBrief" (
    "id" TEXT NOT NULL,
    "inquiryId" TEXT NOT NULL,
    "goals" TEXT NOT NULL,
    "desiredServices" TEXT[],
    "budgetRange" TEXT,
    "targetDate" DATE,
    "additionalNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AgencyProjectBrief_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgencyConsultationSlot" (
    "id" TEXT NOT NULL,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "timezone" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AgencyConsultationSlot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgencyConsultationRequest" (
    "id" TEXT NOT NULL,
    "slotId" TEXT NOT NULL,
    "inquiryId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'REQUESTED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AgencyConsultationRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgencyAuditLog" (
    "id" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "summary" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AgencyAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AgencyService_slug_key" ON "AgencyService"("slug");

-- CreateIndex
CREATE INDEX "AgencyService_published_sortOrder_idx" ON "AgencyService"("published", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "AgencyProject_slug_key" ON "AgencyProject"("slug");

-- CreateIndex
CREATE INDEX "AgencyProject_published_featured_sortOrder_idx" ON "AgencyProject"("published", "featured", "sortOrder");

-- CreateIndex
CREATE INDEX "AgencyProjectService_serviceId_idx" ON "AgencyProjectService"("serviceId");

-- CreateIndex
CREATE UNIQUE INDEX "AgencyProjectImage_fileName_key" ON "AgencyProjectImage"("fileName");

-- CreateIndex
CREATE INDEX "AgencyProjectImage_projectId_sortOrder_idx" ON "AgencyProjectImage"("projectId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "AgencyTeamMember_slug_key" ON "AgencyTeamMember"("slug");

-- CreateIndex
CREATE INDEX "AgencyTeamMember_published_sortOrder_idx" ON "AgencyTeamMember"("published", "sortOrder");

-- CreateIndex
CREATE INDEX "AgencyTestimonial_published_permissionVerified_idx" ON "AgencyTestimonial"("published", "permissionVerified");

-- CreateIndex
CREATE UNIQUE INDEX "AgencyArticle_slug_key" ON "AgencyArticle"("slug");

-- CreateIndex
CREATE INDEX "AgencyArticle_published_publishedAt_idx" ON "AgencyArticle"("published", "publishedAt");

-- CreateIndex
CREATE INDEX "AgencyInquiry_assignedStaffId_status_createdAt_idx" ON "AgencyInquiry"("assignedStaffId", "status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "AgencyProjectBrief_inquiryId_key" ON "AgencyProjectBrief"("inquiryId");

-- CreateIndex
CREATE INDEX "AgencyConsultationSlot_active_startsAt_idx" ON "AgencyConsultationSlot"("active", "startsAt");

-- CreateIndex
CREATE UNIQUE INDEX "AgencyConsultationSlot_startsAt_endsAt_key" ON "AgencyConsultationSlot"("startsAt", "endsAt");

-- CreateIndex
CREATE UNIQUE INDEX "AgencyConsultationRequest_slotId_key" ON "AgencyConsultationRequest"("slotId");

-- CreateIndex
CREATE UNIQUE INDEX "AgencyConsultationRequest_inquiryId_key" ON "AgencyConsultationRequest"("inquiryId");

-- CreateIndex
CREATE INDEX "AgencyAuditLog_entityType_entityId_createdAt_idx" ON "AgencyAuditLog"("entityType", "entityId", "createdAt");

-- CreateIndex
CREATE INDEX "AgencyAuditLog_actorId_createdAt_idx" ON "AgencyAuditLog"("actorId", "createdAt");

-- AddForeignKey
ALTER TABLE "AgencyProjectService" ADD CONSTRAINT "AgencyProjectService_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "AgencyProject"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgencyProjectService" ADD CONSTRAINT "AgencyProjectService_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "AgencyService"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgencyProjectImage" ADD CONSTRAINT "AgencyProjectImage_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "AgencyProject"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgencyInquiry" ADD CONSTRAINT "AgencyInquiry_assignedStaffId_fkey" FOREIGN KEY ("assignedStaffId") REFERENCES "StaffUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgencyProjectBrief" ADD CONSTRAINT "AgencyProjectBrief_inquiryId_fkey" FOREIGN KEY ("inquiryId") REFERENCES "AgencyInquiry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgencyConsultationRequest" ADD CONSTRAINT "AgencyConsultationRequest_slotId_fkey" FOREIGN KEY ("slotId") REFERENCES "AgencyConsultationSlot"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgencyConsultationRequest" ADD CONSTRAINT "AgencyConsultationRequest_inquiryId_fkey" FOREIGN KEY ("inquiryId") REFERENCES "AgencyInquiry"("id") ON DELETE CASCADE ON UPDATE CASCADE;
