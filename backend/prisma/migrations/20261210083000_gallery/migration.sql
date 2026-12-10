CREATE TABLE "GalleryImage" (
  "id" TEXT NOT NULL,
  "fileName" TEXT NOT NULL,
  "mimeType" TEXT NOT NULL,
  "alt" TEXT NOT NULL,
  "visible" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "GalleryImage_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "GalleryImage_fileName_key" ON "GalleryImage"("fileName");
CREATE INDEX "GalleryImage_visible_createdAt_idx" ON "GalleryImage"("visible", "createdAt");
