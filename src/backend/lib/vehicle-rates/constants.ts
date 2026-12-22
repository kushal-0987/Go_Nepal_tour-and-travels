export type RateVehicleCode = "CAR" | "VAN" | "HIACE" | "COASTER" | "BUS";

export const RATE_VEHICLE_TYPES: {
  code: RateVehicleCode;
  label: string;
  sortOrder: number;
}[] = [
  { code: "CAR", label: "Car", sortOrder: 1 },
  { code: "VAN", label: "Van", sortOrder: 2 },
  { code: "HIACE", label: "Hiace", sortOrder: 3 },
  { code: "COASTER", label: "Coaster", sortOrder: 4 },
  { code: "BUS", label: "Bus", sortOrder: 5 },
];

export type RateCategorySlug =
  | "airport-other-charges"
  | "kathmandu-half-day"
  | "kathmandu-full-day"
  | "pokhara-local"
  | "multi-day-tours"
  | "day-return-trips";

export const RATE_CATEGORIES: {
  slug: RateCategorySlug;
  name: string;
  sortOrder: number;
}[] = [
  { slug: "airport-other-charges", name: "Airport & Other Charges", sortOrder: 1 },
  { slug: "kathmandu-half-day", name: "Kathmandu Half Day", sortOrder: 2 },
  { slug: "kathmandu-full-day", name: "Kathmandu Full Day", sortOrder: 3 },
  { slug: "pokhara-local", name: "Pokhara Local", sortOrder: 4 },
  { slug: "multi-day-tours", name: "Multi-Day Tours", sortOrder: 5 },
  { slug: "day-return-trips", name: "Day Return Trips", sortOrder: 6 },
];

export const DAY_RETURN_REGIONS = [
  "Trishuli, Dhunche & Rasuwa",
  "Daman & Simbhanjyang",
  "Namobuddha, Kodari & Jiri",
  "Charaudi & Mugling",
  "Gorkha, Pokhara & Beni",
  "Chitwan & Narayanghat",
  "Hetauda, Birgunj & East",
  "Butwal, Lumbini & West",
] as const;

export type DayReturnRegion = (typeof DAY_RETURN_REGIONS)[number];

/**
 * Produces display_name from source_name without adding "Kathmandu" to any row:
 * - Removes `*`
 * - Applies all required spelling normalizations from Section 4
 */
export function cleanRateDisplayName(sourceName: string): string {
  let out = sourceName.replace(/\*/g, "");

  const replacements: [RegExp, string][] = [
    [/\b(?:Khathmandu|kathmandu)\b/g, "Kathmandu"],
    [/\b(?:Retrun|Retun|Returm)\b/gi, "Return"],
    [/\bBoarder\b/g, "Border"],
    [/\b(?:Syaprobeshi|Syaprobhesi)\b/g, "Syabrubesi"],
    [/\b(?:Mungling|Muglin)\b/g, "Mugling"],
    [/\bSight\s+[Ss]een\b/g, "Sightseeing"],
    [/\bSundarijaal\b/g, "Sundarijal"],
    [/\bDakshinkaali\b/g, "Dakshinkali"],
    [/\bKappan\b/g, "Kapan"],
    [/\bSaakhu\b/g, "Sankhu"],
    [/\b(?:Udayepur|Udaypur)\b/g, "Udayapur"],
    [/\b(?:Kaakadh?bhitta|Kakadvitta)\b/g, "Kakarbhitta"],
    [/\bBhairawa\b/g, "Bhairahawa"],
    [/\bDhankutta\b/g, "Dhankuta"],
    [/\bIllam\b/g, "Ilam"],
    [/\bFidim\b/g, "Phidim"],
    [/\bBirgunjr\b/g, "Birgunj"],
  ];

  for (const [pattern, replacement] of replacements) {
    out = out.replace(pattern, replacement);
  }

  // Normalize accidental spaces before commas or trailing spaces while preserving wording
  out = out.replace(/\s+/g, " ").trim();
  return out;
}

/**
 * Section 7: Dhunche, Syabrubesi and Rasuwagadhi require suitability note.
 */
export function requiresMountainSuitabilityNote(
  displayName: string,
  sourceName?: string
): boolean {
  const hay = `${displayName} ${sourceName ?? ""}`.toLowerCase();
  return (
    hay.includes("dhunche") ||
    hay.includes("syabrubesi") ||
    hay.includes("syaprob") ||
    hay.includes("rasuwagadhi")
  );
}
