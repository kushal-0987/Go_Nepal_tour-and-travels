"use client";

import { useState } from "react";
import type { KailashRouteRecord } from "@/backend/data/kailash-mansarovar";
import type { SiteSettingDTO } from "@/backend/lib/types";
import BookingSidebar, {
  type BookingSelectionState,
} from "@/frontend/components/kailash/BookingSidebar";

export default function MobileBookingBar({
  route,
  settings,
  bookingState,
}: {
  route: KailashRouteRecord;
  settings: SiteSettingDTO;
  bookingState: BookingSelectionState;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      {/* Persistent Mobile Bottom Bar (hidden on lg+ desktop where right sidebar is sticky) */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/98 backdrop-blur-md px-4 pt-2.5 pb-[calc(0.65rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(15,28,46,0.1)]">
        <div className="mx-auto max-w-xl flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="block text-[10.5px] font-extrabold uppercase tracking-wider text-[#0f766e]">
              Route {route.code} &middot; {route.durationLabel}
            </span>
            <strong className="block text-xs sm:text-sm font-extrabold text-[#0f1c2e] truncate">
              {route.publicPricingApproved
                ? "View Approved Pricing"
                : "Request Current Pricing"}
            </strong>
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="shrink-0 rounded-full bg-[#0f766e] hover:bg-[#0d5c56] px-5 py-2.5 text-xs font-extrabold text-white shadow-xs"
          >
            Book / Enquire &rarr;
          </button>
        </div>
      </div>

      {/* Mobile Bottom Sheet / Full Booking Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Book ${route.code} ${route.routeName}`}
          onClick={() => setDrawerOpen(false)}
          className="lg:hidden fixed inset-0 z-50 bg-[#0f1c2e]/70 backdrop-blur-xs flex items-end justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-h-[90svh] overflow-y-auto rounded-t-3xl bg-[#f4f7f9] p-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 px-1">
              <strong className="text-sm font-extrabold text-[#0f1c2e]">
                {route.code} &mdash; {route.routeName}
              </strong>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close booking drawer"
                className="h-8 w-8 rounded-full bg-white border border-slate-200 text-[#0f1c2e] font-bold grid place-items-center"
              >
                &times;
              </button>
            </div>

            <BookingSidebar
              route={route}
              settings={settings}
              bookingState={bookingState}
            />
          </div>
        </div>
      )}
    </>
  );
}
