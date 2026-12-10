CREATE TABLE "RestaurantProfile" (
  "id" TEXT NOT NULL DEFAULT 'saffron',
  "name" TEXT NOT NULL,
  "addressLine1" TEXT NOT NULL,
  "city" TEXT NOT NULL,
  "region" TEXT,
  "postalCode" TEXT,
  "countryCode" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "published" BOOLEAN NOT NULL DEFAULT false,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "RestaurantProfile_pkey" PRIMARY KEY ("id")
);
