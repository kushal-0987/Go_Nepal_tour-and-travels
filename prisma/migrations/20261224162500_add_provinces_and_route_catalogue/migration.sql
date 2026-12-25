-- CreateEnum
CREATE TYPE "PackageWorkflowStage" AS ENUM ('DRAFT', 'NEEDS_REVIEW', 'APPROVED', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "PackageSourceStatus" AS ENUM ('CLIENT_CONFIRMED', 'SOURCE_SUPPORTED', 'PROPOSED', 'CONFLICT_HOLD', 'RESEARCH_LEAD');

-- CreateEnum
CREATE TYPE "ProvinceRelationType" AS ENUM ('PRIMARY', 'INCLUDES_STOP', 'CROSS_PROVINCE');

-- CreateEnum
CREATE TYPE "RouteSegmentMode" AS ENUM ('ROAD', 'TREK', 'FLIGHT', 'CABLE_CAR', 'BOAT');

-- AlterTable
ALTER TABLE "Trip" ADD COLUMN     "altitudeApplies" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "catalogueCode" TEXT,
ADD COLUMN     "clientDurationNote" TEXT,
ADD COLUMN     "difficultyApproved" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "durationNights" INTEGER,
ADD COLUMN     "imageCheckedAt" TEXT,
ADD COLUMN     "imageLicense" TEXT,
ADD COLUMN     "imageProvider" TEXT,
ADD COLUMN     "imageSourceUrl" TEXT,
ADD COLUMN     "imageVerified" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "packageFamilySlug" TEXT,
ADD COLUMN     "packageType" TEXT,
ADD COLUMN     "priceConfirmed" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "primaryProvinceId" TEXT,
ADD COLUMN     "routeSummary" TEXT,
ADD COLUMN     "sourceStatus" "PackageSourceStatus",
ADD COLUMN     "validationNotes" TEXT,
ADD COLUMN     "variantDifference" TEXT,
ADD COLUMN     "workflowStage" "PackageWorkflowStage" NOT NULL DEFAULT 'DRAFT',
ALTER COLUMN "isPublished" SET DEFAULT false;

-- AlterTable
ALTER TABLE "TripFaq" ADD COLUMN     "adminApproved" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "evidenceCodes" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- CreateTable
CREATE TABLE "Province" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "officialName" TEXT NOT NULL,
    "shortLabel" TEXT NOT NULL,
    "legacyNames" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "shortDescription" TEXT NOT NULL,
    "identitySummary" TEXT,
    "thumbnailImage" TEXT NOT NULL,
    "thumbnailSubject" TEXT,
    "featuredTripId" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sourceCodes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Province_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProvinceDestination" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "district" TEXT,
    "provinceId" TEXT NOT NULL,
    "additionalProvSlugs" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "elevationM" INTEGER,
    "category" TEXT,
    "summary" TEXT,
    "routeNotes" TEXT,
    "isResearchLead" BOOLEAN NOT NULL DEFAULT false,
    "sourceCodes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProvinceDestination_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TripProvince" (
    "id" TEXT NOT NULL,
    "tripId" TEXT NOT NULL,
    "provinceId" TEXT NOT NULL,
    "relationType" "ProvinceRelationType" NOT NULL DEFAULT 'PRIMARY',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TripProvince_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TripRouteStop" (
    "id" TEXT NOT NULL,
    "tripId" TEXT NOT NULL,
    "stopOrder" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "district" TEXT,
    "provinceSlug" TEXT,
    "destinationId" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "elevationM" INTEGER,
    "segmentMode" "RouteSegmentMode" NOT NULL DEFAULT 'ROAD',
    "isStart" BOOLEAN NOT NULL DEFAULT false,
    "isEnd" BOOLEAN NOT NULL DEFAULT false,
    "isOvernight" BOOLEAN NOT NULL DEFAULT false,
    "stayNote" TEXT,

    CONSTRAINT "TripRouteStop_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SourceEvidence" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "publisher" TEXT NOT NULL,
    "sourceType" TEXT NOT NULL DEFAULT 'official',
    "publicationDate" TEXT,
    "accessDate" TEXT NOT NULL DEFAULT '2026-12-24',
    "claimsSupported" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "checkedBy" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SourceEvidence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TripSourceEvidence" (
    "id" TEXT NOT NULL,
    "tripId" TEXT NOT NULL,
    "evidenceId" TEXT NOT NULL,
    "claimsNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TripSourceEvidence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PackageAuditLog" (
    "id" TEXT NOT NULL,
    "tripId" TEXT NOT NULL,
    "adminUserId" TEXT,
    "adminEmail" TEXT,
    "action" TEXT NOT NULL,
    "changedFields" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "previousSnapshot" JSONB,
    "nextSnapshot" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PackageAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Province_slug_key" ON "Province"("slug");

-- CreateIndex
CREATE INDEX "Province_isActive_sortOrder_idx" ON "Province"("isActive", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "ProvinceDestination_slug_key" ON "ProvinceDestination"("slug");

-- CreateIndex
CREATE INDEX "ProvinceDestination_provinceId_idx" ON "ProvinceDestination"("provinceId");

-- CreateIndex
CREATE INDEX "ProvinceDestination_isResearchLead_idx" ON "ProvinceDestination"("isResearchLead");

-- CreateIndex
CREATE INDEX "TripProvince_provinceId_relationType_idx" ON "TripProvince"("provinceId", "relationType");

-- CreateIndex
CREATE UNIQUE INDEX "TripProvince_tripId_provinceId_key" ON "TripProvince"("tripId", "provinceId");

-- CreateIndex
CREATE INDEX "TripRouteStop_tripId_idx" ON "TripRouteStop"("tripId");

-- CreateIndex
CREATE INDEX "TripRouteStop_provinceSlug_idx" ON "TripRouteStop"("provinceSlug");

-- CreateIndex
CREATE UNIQUE INDEX "TripRouteStop_tripId_stopOrder_key" ON "TripRouteStop"("tripId", "stopOrder");

-- CreateIndex
CREATE UNIQUE INDEX "SourceEvidence_code_key" ON "SourceEvidence"("code");

-- CreateIndex
CREATE INDEX "TripSourceEvidence_evidenceId_idx" ON "TripSourceEvidence"("evidenceId");

-- CreateIndex
CREATE UNIQUE INDEX "TripSourceEvidence_tripId_evidenceId_key" ON "TripSourceEvidence"("tripId", "evidenceId");

-- CreateIndex
CREATE INDEX "PackageAuditLog_tripId_createdAt_idx" ON "PackageAuditLog"("tripId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Trip_catalogueCode_key" ON "Trip"("catalogueCode");

-- CreateIndex
CREATE INDEX "Trip_primaryProvinceId_isPublished_idx" ON "Trip"("primaryProvinceId", "isPublished");

-- CreateIndex
CREATE INDEX "Trip_packageFamilySlug_idx" ON "Trip"("packageFamilySlug");

-- CreateIndex
CREATE INDEX "Trip_workflowStage_sourceStatus_idx" ON "Trip"("workflowStage", "sourceStatus");

-- AddForeignKey
ALTER TABLE "Trip" ADD CONSTRAINT "Trip_primaryProvinceId_fkey" FOREIGN KEY ("primaryProvinceId") REFERENCES "Province"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Province" ADD CONSTRAINT "Province_featuredTripId_fkey" FOREIGN KEY ("featuredTripId") REFERENCES "Trip"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProvinceDestination" ADD CONSTRAINT "ProvinceDestination_provinceId_fkey" FOREIGN KEY ("provinceId") REFERENCES "Province"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripProvince" ADD CONSTRAINT "TripProvince_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripProvince" ADD CONSTRAINT "TripProvince_provinceId_fkey" FOREIGN KEY ("provinceId") REFERENCES "Province"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripRouteStop" ADD CONSTRAINT "TripRouteStop_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripRouteStop" ADD CONSTRAINT "TripRouteStop_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "ProvinceDestination"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripSourceEvidence" ADD CONSTRAINT "TripSourceEvidence_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripSourceEvidence" ADD CONSTRAINT "TripSourceEvidence_evidenceId_fkey" FOREIGN KEY ("evidenceId") REFERENCES "SourceEvidence"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PackageAuditLog" ADD CONSTRAINT "PackageAuditLog_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;
