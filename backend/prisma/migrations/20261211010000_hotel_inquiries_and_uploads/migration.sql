CREATE TABLE "HotelRoomImage" (
    "id" TEXT NOT NULL,
    "roomTypeId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "alt" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "HotelRoomImage_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "HotelInquiry" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "subject" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "HotelInquiry_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "HotelRoomImage_fileName_key" ON "HotelRoomImage"("fileName");
CREATE INDEX "HotelRoomImage_roomTypeId_sortOrder_idx" ON "HotelRoomImage"("roomTypeId", "sortOrder");
CREATE INDEX "HotelInquiry_status_createdAt_idx" ON "HotelInquiry"("status", "createdAt");
ALTER TABLE "HotelRoomImage" ADD CONSTRAINT "HotelRoomImage_roomTypeId_fkey" FOREIGN KEY ("roomTypeId") REFERENCES "HotelRoomType"("id") ON DELETE CASCADE ON UPDATE CASCADE;
