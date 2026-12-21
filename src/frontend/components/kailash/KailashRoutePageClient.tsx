"use client";

import { useState } from "react";
import type { KailashRouteRecord } from "@/backend/data/kailash-mansarovar";
import type { SiteSettingDTO } from "@/backend/lib/types";
import TripHero from "@/frontend/components/kailash/TripHero";
import SectionNavigation from "@/frontend/components/kailash/SectionNavigation";
import TripFacts from "@/frontend/components/kailash/TripFacts";
import RouteOverview from "@/frontend/components/kailash/RouteOverview";
import TripHighlights from "@/frontend/components/kailash/TripHighlights";
import ItineraryTimeline from "@/frontend/components/kailash/ItineraryTimeline";
import DepartureCalendar from "@/frontend/components/kailash/DepartureCalendar";
import PricingSection from "@/frontend/components/kailash/PricingSection";
import IncludedExcluded from "@/frontend/components/kailash/IncludedExcluded";
import AdditionalExpenses from "@/frontend/components/kailash/AdditionalExpenses";
import PreparationGuide from "@/frontend/components/kailash/PreparationGuide";
import BookingSidebar from "@/frontend/components/kailash/BookingSidebar";
import MobileBookingBar from "@/frontend/components/kailash/MobileBookingBar";
import RelatedRoutes from "@/frontend/components/kailash/RelatedRoutes";

export default function KailashRoutePageClient({
  route,
  otherRoutes,
  settings,
}: {
  route: KailashRouteRecord;
  otherRoutes: KailashRouteRecord[];
  settings: SiteSettingDTO;
}) {
  const [selectedDate, setSelectedDate] = useState<string>(
    route.departures2027[0]?.dateLabel ?? ""
  );
  const [travellers, setTravellers] = useState<number>(2);
  const [nationalityTier, setNationalityTier] = useState<string>(
    "Indian Nationals · Group Joining"
  );

  const bookingState = {
    selectedDate,
    setSelectedDate,
    travellers,
    setTravellers,
    nationalityTier,
    setNationalityTier,
  };

  return (
    <div className="bg-[#f4f7f9]">
      <TripHero route={route} />
      <SectionNavigation />

      {/* PART 5 — TWO-COLUMN LAYOUT WITH PERSISTENT STICKY RIGHT BOOKING CARD ON DESKTOP */}
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_430px] gap-9 items-start">
        {/* LEFT COLUMN (~68% width on desktop) */}
        <div className="min-w-0 space-y-7">
          <TripFacts route={route} />
          <RouteOverview route={route} />
          <TripHighlights route={route} />
          <ItineraryTimeline route={route} />
          <DepartureCalendar
            route={route}
            selectedDate={selectedDate}
            onSelectDate={(d) => setSelectedDate(d)}
          />
          <PricingSection route={route} />
          <IncludedExcluded route={route} />
          <AdditionalExpenses route={route} />
          <PreparationGuide route={route} />

          {/* Why Choose This Route? (open matching design across all pages) */}
          {route.highlights.length > 0 && (
            <div className="border-t border-slate-200/80 pt-9 space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-9 w-9 rounded-full bg-[#fff3e8] text-[#d97724] grid place-items-center shrink-0">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1.1 2h5.8c.1-.8.5-1.5 1.1-2A7 7 0 0 0 12 2z" />
                  </svg>
                </span>
                <h2 className="font-serif text-3xl font-bold text-[#0f1c2e]">
                  Why Choose This Route?
                </h2>
              </div>
              <ul className="space-y-2.5">
                {route.highlights.map((h, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-sm sm:text-[15px] font-medium text-[#0f1c2e] leading-relaxed"
                  >
                    <span className="mt-2 h-2 w-2 rounded-full bg-[#e08b3e]/85 shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN — PERSISTENT STICKY BOOKING SIDEBAR ON DESKTOP (lg: 1024px+) */}
        <aside
          aria-label="Persistent route booking card"
          className="hidden lg:block sticky top-[146px] self-start"
        >
          <BookingSidebar
            route={route}
            settings={settings}
            bookingState={bookingState}
          />
        </aside>

        {/* TABLET INLINE BOOKING CARD (768px–1023px) */}
        <div className="hidden md:block lg:hidden">
          <BookingSidebar
            route={route}
            settings={settings}
            bookingState={bookingState}
          />
        </div>
      </div>

      {/* SECTION 19 — Related Kailash Routes */}
      <RelatedRoutes otherRoutes={otherRoutes} />

      {/* PART 6 — MOBILE PERSISTENT BOTTOM BOOKING BAR & DRAWER */}
      <MobileBookingBar
        route={route}
        settings={settings}
        bookingState={bookingState}
      />
    </div>
  );
}
