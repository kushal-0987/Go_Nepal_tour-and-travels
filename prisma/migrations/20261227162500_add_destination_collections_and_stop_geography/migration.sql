-- Additive migration: DestinationCollection (nepal, india, tibet, kailash),
-- TripCollection many-to-many join, and per-stop geography fields on TripRouteStop.

CREATE TABLE IF NOT EXISTS "DestinationCollection" (
  "id" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "shortLabel" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "heroHeading" TEXT NOT NULL,
  "heroIntro" TEXT NOT NULL,
  "heroImage" TEXT NOT NULL,
  "navImage" TEXT NOT NULL,
  "imageRelevanceVerified" BOOLEAN NOT NULL DEFAULT true,
  "imageSourceVerified" BOOLEAN NOT NULL DEFAULT false,
  "imageLicenseVerified" BOOLEAN NOT NULL DEFAULT false,
  "imageAttribution" TEXT,
  "metaTitle" TEXT,
  "metaDescription" TEXT,
  "travelRequirementsNote" TEXT,
  "highlights" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "faqs" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "featuredInNav" BOOLEAN NOT NULL DEFAULT true,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "DestinationCollection_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "DestinationCollection_slug_key"
  ON "DestinationCollection"("slug");

CREATE INDEX IF NOT EXISTS "DestinationCollection_isActive_featuredInNav_sortOrder_idx"
  ON "DestinationCollection"("isActive", "featuredInNav", "sortOrder");

CREATE TABLE IF NOT EXISTS "TripCollection" (
  "id" TEXT NOT NULL,
  "tripId" TEXT NOT NULL,
  "collectionId" TEXT NOT NULL,
  "isPrimary" BOOLEAN NOT NULL DEFAULT false,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "TripCollection_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "TripCollection_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "TripCollection_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "DestinationCollection"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "TripCollection_tripId_collectionId_key"
  ON "TripCollection"("tripId", "collectionId");

CREATE INDEX IF NOT EXISTS "TripCollection_collectionId_sortOrder_idx"
  ON "TripCollection"("collectionId", "sortOrder");

ALTER TABLE "TripRouteStop"
  ADD COLUMN IF NOT EXISTS "country" TEXT,
  ADD COLUMN IF NOT EXISTS "adminRegion" TEXT,
  ADD COLUMN IF NOT EXISTS "prefectureDistrict" TEXT,
  ADD COLUMN IF NOT EXISTS "locality" TEXT,
  ADD COLUMN IF NOT EXISTS "accessHub" TEXT,
  ADD COLUMN IF NOT EXISTS "destinationRole" TEXT,
  ADD COLUMN IF NOT EXISTS "isOptional" BOOLEAN NOT NULL DEFAULT false;
