/**
 * Supplier Provider Adapter Interface for Go Nepal Hotels & Stays.
 *
 * IMPORTANT: Never fabricate live rates, availability, or instant bookings.
 * All three adapters (Expedia Rapid, Booking.com Demand, Hotelbeds) return
 * honest disconnected responses until real API credentials are configured.
 */

export type HotelProviderCode =
  | "EXPEDIA_RAPID"
  | "BOOKING_DEMAND"
  | "HOTELBEDS";

export interface HotelSearchCriteria {
  destination: string;
  countrySlug?: string;
  checkIn?: string;
  checkOut?: string;
  adults?: number;
  children?: number;
  rooms?: number;
}

export interface LiveRateQuote {
  providerCode: HotelProviderCode;
  externalPropertyId: string;
  roomName: string;
  currency: string;
  totalAmount: number;
  taxIncluded: boolean;
  breakfastIncluded: boolean;
  cancellationSummary: string;
  retrievedAt: string;
}

export interface ProviderAdapterStatus {
  code: HotelProviderCode;
  name: string;
  isConnected: boolean;
  missingEnvVars: string[];
  message: string;
}

export interface HotelProviderAdapter {
  readonly code: HotelProviderCode;
  readonly name: string;
  getStatus(): ProviderAdapterStatus;
  searchAvailability(criteria: HotelSearchCriteria): Promise<{
    ok: false;
    reason: "PROVIDER_NOT_CONNECTED";
    message: string;
    quotes: LiveRateQuote[];
  }>;
}

function createDisconnectedAdapter(
  code: HotelProviderCode,
  name: string,
  requiredEnvVars: string[],
): HotelProviderAdapter {
  return {
    code,
    name,
    getStatus() {
      const missingEnvVars = requiredEnvVars.filter(
        (key) => !process.env[key] || process.env[key]!.trim().length === 0,
      );
      const isConnected = false; // Adapter HTTP integration intentionally awaits credentials & certification
      return {
        code,
        name,
        isConnected,
        missingEnvVars,
        message:
          missingEnvVars.length > 0
            ? `Not connected. Missing environment variables: ${missingEnvVars.join(", ")}.`
            : "Credentials detected, awaiting provider certification and live adapter activation.",
      };
    },
    async searchAvailability(criteria) {
      return {
        ok: false,
        reason: "PROVIDER_NOT_CONNECTED",
        message: `${name} live availability is not connected for "${criteria.destination}". Go Nepal is displaying Request a Quote enquiries only.`,
        quotes: [],
      };
    },
  };
}

export const expediaRapidAdapter = createDisconnectedAdapter(
  "EXPEDIA_RAPID",
  "Expedia Rapid API",
  ["EXPEDIA_RAPID_KEY", "EXPEDIA_RAPID_SECRET"],
);

export const bookingDemandAdapter = createDisconnectedAdapter(
  "BOOKING_DEMAND",
  "Booking.com Demand API",
  ["BOOKING_DEMAND_API_KEY", "BOOKING_DEMAND_AFFILIATE_ID"],
);

export const hotelbedsAdapter = createDisconnectedAdapter(
  "HOTELBEDS",
  "Hotelbeds APItude",
  ["HOTELBEDS_API_KEY", "HOTELBEDS_API_SECRET"],
);

export const HOTEL_PROVIDER_ADAPTERS: HotelProviderAdapter[] = [
  expediaRapidAdapter,
  bookingDemandAdapter,
  hotelbedsAdapter,
];

export function getAllProviderStatuses(): ProviderAdapterStatus[] {
  return HOTEL_PROVIDER_ADAPTERS.map((adapter) => adapter.getStatus());
}
