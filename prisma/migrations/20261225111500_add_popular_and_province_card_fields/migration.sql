-- Additive migration: move Popular discovery config, Priority Tour flag,
-- and Province card taglines / Tours & Treks cover images into PostgreSQL.

ALTER TABLE "Trip"
  ADD COLUMN IF NOT EXISTS "isPopular" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "popularGroup" TEXT,
  ADD COLUMN IF NOT EXISTS "popularTier" TEXT,
  ADD COLUMN IF NOT EXISTS "popularOrder" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "popularNote" TEXT,
  ADD COLUMN IF NOT EXISTS "isPriorityTour" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "Province"
  ADD COLUMN IF NOT EXISTS "cardTagline" TEXT,
  ADD COLUMN IF NOT EXISTS "toursCoverImage" TEXT,
  ADD COLUMN IF NOT EXISTS "treksCoverImage" TEXT;
