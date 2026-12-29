-- Additive migration: Go Nepal Hotels & Stays Ecosystem
-- Reuses existing Trip, TripRouteStop, and Customer models cleanly.

DO $$ BEGIN
  CREATE TYPE "HotelVerificationStatus" AS ENUM ('VERIFIED', 'SOURCE_SUPPORTED', 'PENDING_VERIFICATION', 'CONFLICT', 'INACTIVE');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "HotelPublicationStatus" AS ENUM ('DRAFT', 'PENDING_REVIEW', 'APPROVED', 'PUBLISHED', 'ARCHIVED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "HotelPriceStatus" AS ENUM ('LIVE_RATE', 'PUBLISHED_REFERENCE_RATE', 'REQUEST_QUOTE');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "HotelMediaVerificationStatus" AS ENUM ('VERIFIED', 'PENDING', 'REJECTED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS "HotelProperty" (
  "id" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "officialWebsite" TEXT,
  "email" TEXT,
  "phone" TEXT,
  "propertyType" TEXT NOT NULL DEFAULT 'Hotel',
  "internalCategory" TEXT NOT NULL DEFAULT 'Comfort',
  "officialStarRating" INTEGER,
  "classificationAuthority" TEXT,
  "classificationCertificate" TEXT,
  "facilities" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "checkInTime" TEXT,
  "checkOutTime" TEXT,
  "cancellationSummary" TEXT,
  "seasonalClosureNote" TEXT,
  "nearbyLandmarks" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "guestRating" DOUBLE PRECISION,
  "reviewCount" INTEGER,
  "reviewSource" TEXT,
  "priceStatus" "HotelPriceStatus" NOT NULL DEFAULT 'REQUEST_QUOTE',
  "startingRateAmount" INTEGER,
  "startingRateCurrency" TEXT,
  "verificationStatus" "HotelVerificationStatus" NOT NULL DEFAULT 'PENDING_VERIFICATION',
  "publicationStatus" "HotelPublicationStatus" NOT NULL DEFAULT 'DRAFT',
  "isFeatured" BOOLEAN NOT NULL DEFAULT false,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "lastVerifiedAt" TIMESTAMP(3),
  "verifiedBy" TEXT,
  "conflictNotes" TEXT,
  "metaTitle" TEXT,
  "metaDescription" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "HotelProperty_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "HotelProperty_slug_key" ON "HotelProperty"("slug");
CREATE INDEX IF NOT EXISTS "HotelProperty_publicationStatus_verificationStatus_idx" ON "HotelProperty"("publicationStatus", "verificationStatus");
CREATE INDEX IF NOT EXISTS "HotelProperty_isFeatured_sortOrder_idx" ON "HotelProperty"("isFeatured", "sortOrder");

CREATE TABLE IF NOT EXISTS "HotelLocation" (
  "id" TEXT NOT NULL,
  "hotelId" TEXT NOT NULL,
  "countrySlug" TEXT NOT NULL,
  "country" TEXT NOT NULL,
  "province" TEXT,
  "district" TEXT,
  "municipality" TEXT,
  "localitySlug" TEXT NOT NULL,
  "locality" TEXT NOT NULL,
  "address" TEXT,
  "latitude" DOUBLE PRECISION,
  "longitude" DOUBLE PRECISION,
  CONSTRAINT "HotelLocation_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "HotelLocation_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "HotelProperty"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "HotelLocation_hotelId_key" ON "HotelLocation"("hotelId");
CREATE INDEX IF NOT EXISTS "HotelLocation_countrySlug_localitySlug_idx" ON "HotelLocation"("countrySlug", "localitySlug");

CREATE TABLE IF NOT EXISTS "HotelRoomType" (
  "id" TEXT NOT NULL,
  "hotelId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "roomSize" TEXT,
  "bedType" TEXT,
  "maxAdults" INTEGER NOT NULL DEFAULT 2,
  "maxChildren" INTEGER NOT NULL DEFAULT 0,
  "bathroomType" TEXT,
  "roomView" TEXT,
  "roomFacilities" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "active" BOOLEAN NOT NULL DEFAULT true,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "HotelRoomType_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "HotelRoomType_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "HotelProperty"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "HotelRoomType_hotelId_active_idx" ON "HotelRoomType"("hotelId", "active");

CREATE TABLE IF NOT EXISTS "HotelRatePlan" (
  "id" TEXT NOT NULL,
  "roomTypeId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'USD',
  "basePrice" INTEGER,
  "priceStatus" "HotelPriceStatus" NOT NULL DEFAULT 'REQUEST_QUOTE',
  "taxIncluded" BOOLEAN NOT NULL DEFAULT false,
  "breakfastIncluded" BOOLEAN NOT NULL DEFAULT false,
  "mealPlan" TEXT,
  "cancellationPolicy" TEXT,
  "validFrom" TIMESTAMP(3),
  "validUntil" TIMESTAMP(3),
  "source" TEXT,
  "retrievedAt" TIMESTAMP(3),
  "active" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "HotelRatePlan_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "HotelRatePlan_roomTypeId_fkey" FOREIGN KEY ("roomTypeId") REFERENCES "HotelRoomType"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "HotelRatePlan_roomTypeId_active_idx" ON "HotelRatePlan"("roomTypeId", "active");

CREATE TABLE IF NOT EXISTS "HotelMediaAsset" (
  "id" TEXT NOT NULL,
  "hotelId" TEXT NOT NULL,
  "roomTypeId" TEXT,
  "imageUrl" TEXT NOT NULL,
  "sourceUrl" TEXT,
  "provider" TEXT,
  "licence" TEXT,
  "attribution" TEXT,
  "altText" TEXT NOT NULL,
  "category" TEXT NOT NULL DEFAULT 'exterior',
  "verificationStatus" "HotelMediaVerificationStatus" NOT NULL DEFAULT 'PENDING',
  "isPrimary" BOOLEAN NOT NULL DEFAULT false,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "HotelMediaAsset_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "HotelMediaAsset_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "HotelProperty"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "HotelMediaAsset_roomTypeId_fkey" FOREIGN KEY ("roomTypeId") REFERENCES "HotelRoomType"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "HotelMediaAsset_hotelId_isPrimary_sortOrder_idx" ON "HotelMediaAsset"("hotelId", "isPrimary", "sortOrder");

CREATE TABLE IF NOT EXISTS "HotelSourceEvidence" (
  "id" TEXT NOT NULL,
  "hotelId" TEXT NOT NULL,
  "sourceName" TEXT NOT NULL,
  "sourceUrl" TEXT NOT NULL,
  "claim" TEXT NOT NULL,
  "sourceType" TEXT NOT NULL DEFAULT 'official',
  "confidence" "HotelVerificationStatus" NOT NULL DEFAULT 'SOURCE_SUPPORTED',
  "verifiedAt" TIMESTAMP(3),
  "verifiedBy" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "HotelSourceEvidence_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "HotelSourceEvidence_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "HotelProperty"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "HotelSourceEvidence_hotelId_idx" ON "HotelSourceEvidence"("hotelId");

CREATE TABLE IF NOT EXISTS "HotelProvider" (
  "id" TEXT NOT NULL,
  "code" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "docsUrl" TEXT NOT NULL,
  "isConnected" BOOLEAN NOT NULL DEFAULT false,
  "isActive" BOOLEAN NOT NULL DEFAULT false,
  "statusNote" TEXT,
  "capabilities" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "HotelProvider_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "HotelProvider_code_key" ON "HotelProvider"("code");

CREATE TABLE IF NOT EXISTS "TripHotelStop" (
  "id" TEXT NOT NULL,
  "tripId" TEXT NOT NULL,
  "routeStopId" TEXT NOT NULL,
  "hotelId" TEXT NOT NULL,
  "matchType" TEXT NOT NULL DEFAULT 'EXACT_LOCALITY',
  "distanceKm" DOUBLE PRECISION,
  "recommended" BOOLEAN NOT NULL DEFAULT false,
  "overnightRelevant" BOOLEAN NOT NULL DEFAULT true,
  "verificationStatus" "HotelVerificationStatus" NOT NULL DEFAULT 'SOURCE_SUPPORTED',
  "adminApproved" BOOLEAN NOT NULL DEFAULT true,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "TripHotelStop_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "TripHotelStop_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "TripHotelStop_routeStopId_fkey" FOREIGN KEY ("routeStopId") REFERENCES "TripRouteStop"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "TripHotelStop_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "HotelProperty"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "TripHotelStop_routeStopId_hotelId_key" ON "TripHotelStop"("routeStopId", "hotelId");
CREATE INDEX IF NOT EXISTS "TripHotelStop_tripId_routeStopId_idx" ON "TripHotelStop"("tripId", "routeStopId");
CREATE INDEX IF NOT EXISTS "TripHotelStop_hotelId_idx" ON "TripHotelStop"("hotelId");

CREATE TABLE IF NOT EXISTS "HotelEnquiry" (
  "id" TEXT NOT NULL,
  "reference" TEXT NOT NULL,
  "customerName" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "phone" TEXT,
  "hotelId" TEXT,
  "tripId" TEXT,
  "checkIn" TIMESTAMP(3),
  "checkOut" TIMESTAMP(3),
  "adults" INTEGER NOT NULL DEFAULT 2,
  "children" INTEGER NOT NULL DEFAULT 0,
  "rooms" INTEGER NOT NULL DEFAULT 1,
  "categoryPref" TEXT,
  "message" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'NEW',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "HotelEnquiry_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "HotelEnquiry_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "HotelProperty"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "HotelEnquiry_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "HotelEnquiry_reference_key" ON "HotelEnquiry"("reference");
CREATE INDEX IF NOT EXISTS "HotelEnquiry_status_createdAt_idx" ON "HotelEnquiry"("status", "createdAt");
CREATE INDEX IF NOT EXISTS "HotelEnquiry_hotelId_idx" ON "HotelEnquiry"("hotelId");

CREATE TABLE IF NOT EXISTS "HotelBooking" (
  "id" TEXT NOT NULL,
  "reference" TEXT NOT NULL,
  "customerId" TEXT,
  "hotelId" TEXT NOT NULL,
  "roomTypeId" TEXT,
  "tripId" TEXT,
  "checkIn" TIMESTAMP(3) NOT NULL,
  "checkOut" TIMESTAMP(3) NOT NULL,
  "adults" INTEGER NOT NULL DEFAULT 2,
  "children" INTEGER NOT NULL DEFAULT 0,
  "rooms" INTEGER NOT NULL DEFAULT 1,
  "currency" TEXT NOT NULL DEFAULT 'USD',
  "totalPrice" INTEGER,
  "supplierReference" TEXT,
  "bookingStatus" "BookingStatus" NOT NULL DEFAULT 'PENDING',
  "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'UNPAID',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "HotelBooking_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "HotelBooking_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "HotelBooking_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "HotelProperty"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "HotelBooking_roomTypeId_fkey" FOREIGN KEY ("roomTypeId") REFERENCES "HotelRoomType"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "HotelBooking_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "HotelBooking_reference_key" ON "HotelBooking"("reference");
CREATE INDEX IF NOT EXISTS "HotelBooking_hotelId_bookingStatus_idx" ON "HotelBooking"("hotelId", "bookingStatus");
CREATE INDEX IF NOT EXISTS "HotelBooking_customerId_idx" ON "HotelBooking"("customerId");
