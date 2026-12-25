export type WorkflowStageValue =
  | "DRAFT"
  | "NEEDS_REVIEW"
  | "APPROVED"
  | "PUBLISHED"
  | "ARCHIVED";

export type SourceStatusValue =
  | "CLIENT_CONFIRMED"
  | "SOURCE_SUPPORTED"
  | "PROPOSED"
  | "CONFLICT_HOLD"
  | "RESEARCH_LEAD";

export type RouteSegmentModeValue =
  | "ROAD"
  | "TREK"
  | "FLIGHT"
  | "CABLE_CAR"
  | "BOAT";

export type ProvinceRelationValue =
  | "PRIMARY"
  | "INCLUDES_STOP"
  | "CROSS_PROVINCE";

export interface RouteStopQaInput {
  name: string;
  district?: string | null;
  provinceSlug?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  elevationM?: number | null;
  segmentMode?: RouteSegmentModeValue;
  isStart?: boolean;
  isEnd?: boolean;
  isOvernight?: boolean;
  stayNote?: string | null;
}

export interface DurationValidationResult {
  valid: boolean;
  warnings: string[];
}

export function validateDurationConsistency(params: {
  days: number;
  durationNights?: number | null;
  itineraryDayCount: number;
  overnightStopCount?: number;
}): DurationValidationResult {
  const warnings: string[] = [];
  const { days, durationNights, itineraryDayCount, overnightStopCount = 0 } = params;

  if (durationNights !== null && durationNights !== undefined) {
    if (days !== durationNights + 1) {
      warnings.push(
        `Duration mismatch: ${durationNights} night(s) normally corresponds to ${durationNights + 1} day(s), but package days is set to ${days}.`,
      );
    }
    if (durationNights > 0 && overnightStopCount > 0 && overnightStopCount > durationNights + 1) {
      warnings.push(
        `Route has ${overnightStopCount} overnight stops marked for a ${durationNights}-night itinerary.`,
      );
    }
  }

  if (itineraryDayCount > 0 && itineraryDayCount !== days) {
    warnings.push(
      `Itinerary day list has ${itineraryDayCount} entry/entries while total duration is ${days} day(s). (Multi-day grouped labels are allowed if intentional.)`,
    );
  }

  return {
    valid: warnings.length === 0,
    warnings,
  };
}

export interface RouteQaResult {
  valid: boolean;
  warnings: string[];
}

function normalizePlaceToken(raw: string): string {
  return raw
    .toLowerCase()
    .split(/[\/,(]/)[0]
    .replace(/[^a-z0-9\s]/g, "")
    .trim();
}

export function validateRouteStopsQA(params: {
  stops: RouteStopQaInput[];
  startPoint?: string | null;
  endPoint?: string | null;
  durationNights?: number | null;
}): RouteQaResult {
  const warnings: string[] = [];
  const { stops, startPoint, endPoint, durationNights } = params;

  if (!stops || stops.length === 0) {
    return { valid: true, warnings: [] };
  }

  for (let i = 0; i < stops.length; i++) {
    const curr = stops[i];
    if (i > 0) {
      const prev = stops[i - 1];
      if (curr.name.trim().toLowerCase() === prev.name.trim().toLowerCase()) {
        warnings.push(
          `Duplicate consecutive stop "${curr.name}" at positions ${i} and ${i + 1}.`,
        );
      }
    }
    if (!curr.provinceSlug) {
      warnings.push(`Stop #${i + 1} ("${curr.name}") is missing a province tag.`);
    }
    if (curr.latitude == null || curr.longitude == null) {
      warnings.push(
        `Stop #${i + 1} ("${curr.name}") has no verified coordinates and will be omitted from map pins.`,
      );
    }
  }

  if (!stops.some((s) => s.isStart)) {
    warnings.push("No stop is marked as the route Start point.");
  }
  if (!stops.some((s) => s.isEnd)) {
    warnings.push("No stop is marked as the route End point.");
  }

  if (
    durationNights !== null &&
    durationNights !== undefined &&
    durationNights > 0 &&
    !stops.some((s) => s.isOvernight)
  ) {
    warnings.push(
      `No overnight locations are marked on this ${durationNights}-night route.`,
    );
  }

  const firstStop = stops[0];
  const lastStop = stops[stops.length - 1];

  if (startPoint && firstStop) {
    const sToken = normalizePlaceToken(startPoint);
    const fToken = normalizePlaceToken(firstStop.name);
    if (sToken && fToken && !firstStop.name.toLowerCase().includes(sToken) && !startPoint.toLowerCase().includes(fToken)) {
      warnings.push(
        `First route stop ("${firstStop.name}") differs from package Start Point ("${startPoint}").`,
      );
    }
  }

  if (endPoint && lastStop && stops.length >= 2) {
    const eToken = normalizePlaceToken(endPoint);
    const lToken = normalizePlaceToken(lastStop.name);
    if (eToken && lToken && !lastStop.name.toLowerCase().includes(eToken) && !endPoint.toLowerCase().includes(lToken)) {
      warnings.push(
        `Last route stop ("${lastStop.name}") differs from package End Point ("${endPoint}") — check if return leg is missing.`,
      );
    }
  }

  return {
    valid: warnings.length === 0,
    warnings,
  };
}

export interface PublishGateResult {
  allowed: boolean;
  blockingErrors: string[];
  reviewWarnings: string[];
}

export function evaluatePublishGate(params: {
  wantsPublished: boolean;
  workflowStage?: WorkflowStageValue | null;
  sourceStatus?: SourceStatusValue | null;
  imageVerified?: boolean;
  itineraryDayCount?: number;
}): PublishGateResult {
  const blockingErrors: string[] = [];
  const reviewWarnings: string[] = [];
  const {
    wantsPublished,
    workflowStage = "DRAFT",
    sourceStatus,
    imageVerified = true,
    itineraryDayCount,
  } = params;

  const isApprovingOrPublishing =
    wantsPublished ||
    workflowStage === "APPROVED" ||
    workflowStage === "PUBLISHED";

  if (isApprovingOrPublishing) {
    if (sourceStatus === "CONFLICT_HOLD") {
      blockingErrors.push(
        "Packages marked CONFLICT / HOLD cannot be approved or published until the route/duration conflict is resolved and source status is updated.",
      );
    }
    if (sourceStatus === "RESEARCH_LEAD") {
      blockingErrors.push(
        "Packages marked RESEARCH LEAD cannot be approved or published until operator route stages are verified.",
      );
    }
  }

  if (wantsPublished) {
    if (workflowStage === "ARCHIVED") {
      blockingErrors.push("Archived packages cannot be published directly.");
    }
    if (itineraryDayCount !== undefined && itineraryDayCount === 0) {
      blockingErrors.push(
        "Cannot publish a package without at least one verified itinerary day.",
      );
    }
    if (!imageVerified) {
      reviewWarnings.push(
        "Hero image is not yet marked location-verified; public page will display the neutral pending-photo state.",
      );
    }
    if (sourceStatus === "PROPOSED") {
      reviewWarnings.push(
        "Package source status is still PROPOSED (planning recommendation).",
      );
    }
  }

  return {
    allowed: blockingErrors.length === 0,
    blockingErrors,
    reviewWarnings,
  };
}
