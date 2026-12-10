-- CreateEnum
CREATE TYPE "HotelReservationStatus" AS ENUM ('CONFIRMED', 'CANCELLED', 'CHECKED_IN', 'CHECKED_OUT');

-- CreateEnum
CREATE TYPE "HotelPaymentStatus" AS ENUM ('NOT_CONFIGURED', 'PENDING', 'RECORDED', 'FAILED', 'REFUNDED');

-- CreateTable
CREATE TABLE "HotelProfile" (
    "id" TEXT NOT NULL DEFAULT 'escape-ordinary',
    "displayName" TEXT NOT NULL,
    "tagline" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "address" TEXT,
    "city" TEXT,
    "countryCode" TEXT,
    "timezone" TEXT NOT NULL DEFAULT 'UTC',
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "contactEmail" TEXT,
    "contactPhone" TEXT,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HotelProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HotelRoomType" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "capacity" INTEGER NOT NULL,
    "amenities" TEXT[],
    "baseRateMinor" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "active" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HotelRoomType_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HotelRoom" (
    "id" TEXT NOT NULL,
    "roomTypeId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "HotelRoom_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HotelRatePeriod" (
    "id" TEXT NOT NULL,
    "roomTypeId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "startsOn" DATE NOT NULL,
    "endsOn" DATE NOT NULL,
    "nightlyRateMinor" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "HotelRatePeriod_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HotelOffer" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "startsOn" DATE,
    "endsOn" DATE,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HotelOffer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HotelService" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "icon" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "HotelService_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HotelReservation" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "managementTokenHash" TEXT NOT NULL,
    "roomTypeId" TEXT NOT NULL,
    "guestName" TEXT NOT NULL,
    "guestEmail" TEXT NOT NULL,
    "guestPhone" TEXT,
    "guestCount" INTEGER NOT NULL,
    "checkIn" DATE NOT NULL,
    "checkOut" DATE NOT NULL,
    "nights" INTEGER NOT NULL,
    "totalMinor" INTEGER NOT NULL,
    "currency" TEXT NOT NULL,
    "status" "HotelReservationStatus" NOT NULL DEFAULT 'CONFIRMED',
    "paymentStatus" "HotelPaymentStatus" NOT NULL DEFAULT 'NOT_CONFIGURED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HotelReservation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HotelReservationRoom" (
    "id" TEXT NOT NULL,
    "reservationId" TEXT NOT NULL,
    "roomId" TEXT NOT NULL,

    CONSTRAINT "HotelReservationRoom_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HotelPaymentRecord" (
    "id" TEXT NOT NULL,
    "reservationId" TEXT NOT NULL,
    "amountMinor" INTEGER NOT NULL,
    "currency" TEXT NOT NULL,
    "status" "HotelPaymentStatus" NOT NULL,
    "method" TEXT NOT NULL,
    "reference" TEXT,
    "recordedBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HotelPaymentRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HotelAuditLog" (
    "id" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "summary" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HotelAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "HotelRoomType_slug_key" ON "HotelRoomType"("slug");

-- CreateIndex
CREATE INDEX "HotelRoomType_active_capacity_idx" ON "HotelRoomType"("active", "capacity");

-- CreateIndex
CREATE INDEX "HotelRoom_roomTypeId_active_idx" ON "HotelRoom"("roomTypeId", "active");

-- CreateIndex
CREATE UNIQUE INDEX "HotelRoom_roomTypeId_label_key" ON "HotelRoom"("roomTypeId", "label");

-- CreateIndex
CREATE INDEX "HotelRatePeriod_roomTypeId_startsOn_endsOn_active_idx" ON "HotelRatePeriod"("roomTypeId", "startsOn", "endsOn", "active");

-- CreateIndex
CREATE UNIQUE INDEX "HotelOffer_slug_key" ON "HotelOffer"("slug");

-- CreateIndex
CREATE INDEX "HotelService_published_sortOrder_idx" ON "HotelService"("published", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "HotelReservation_reference_key" ON "HotelReservation"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "HotelReservation_managementTokenHash_key" ON "HotelReservation"("managementTokenHash");

-- CreateIndex
CREATE INDEX "HotelReservation_roomTypeId_checkIn_checkOut_status_idx" ON "HotelReservation"("roomTypeId", "checkIn", "checkOut", "status");

-- CreateIndex
CREATE INDEX "HotelReservation_guestEmail_createdAt_idx" ON "HotelReservation"("guestEmail", "createdAt");

-- CreateIndex
CREATE INDEX "HotelReservationRoom_roomId_reservationId_idx" ON "HotelReservationRoom"("roomId", "reservationId");

-- CreateIndex
CREATE UNIQUE INDEX "HotelReservationRoom_reservationId_roomId_key" ON "HotelReservationRoom"("reservationId", "roomId");

-- CreateIndex
CREATE INDEX "HotelPaymentRecord_reservationId_createdAt_idx" ON "HotelPaymentRecord"("reservationId", "createdAt");

-- CreateIndex
CREATE INDEX "HotelAuditLog_entityType_entityId_createdAt_idx" ON "HotelAuditLog"("entityType", "entityId", "createdAt");

-- AddForeignKey
ALTER TABLE "HotelRoom" ADD CONSTRAINT "HotelRoom_roomTypeId_fkey" FOREIGN KEY ("roomTypeId") REFERENCES "HotelRoomType"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HotelRatePeriod" ADD CONSTRAINT "HotelRatePeriod_roomTypeId_fkey" FOREIGN KEY ("roomTypeId") REFERENCES "HotelRoomType"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HotelReservation" ADD CONSTRAINT "HotelReservation_roomTypeId_fkey" FOREIGN KEY ("roomTypeId") REFERENCES "HotelRoomType"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HotelReservationRoom" ADD CONSTRAINT "HotelReservationRoom_reservationId_fkey" FOREIGN KEY ("reservationId") REFERENCES "HotelReservation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HotelReservationRoom" ADD CONSTRAINT "HotelReservationRoom_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "HotelRoom"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HotelPaymentRecord" ADD CONSTRAINT "HotelPaymentRecord_reservationId_fkey" FOREIGN KEY ("reservationId") REFERENCES "HotelReservation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

