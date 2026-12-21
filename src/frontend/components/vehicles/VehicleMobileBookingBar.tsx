"use client";

import { useState } from "react";
import type { VehicleRecord } from "@/backend/data/vehicles";
import type { SiteSettingDTO } from "@/backend/lib/types";
import VehicleBookingSidebar from "@/frontend/components/vehicles/VehicleBookingSidebar";

export default function VehicleMobileBookingBar({
  vehicle,
  settings,
}: {
  vehicle: VehicleRecord;
  settings: SiteSettingDTO;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/98 backdrop-blur-md px-4 pt-2.5 pb-[calc(0.65rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(15,28,46,0.1)]">
        <div className="mx-auto max-w-xl flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="block text-[10.5px] font-extrabold uppercase tracking-wider text-[#0f766e]">
              {vehicle.categoryLabel} &middot; {vehicle.passengerCapacity} Pax
            </span>
            <strong className="block text-xs sm:text-sm font-extrabold text-[#0f1c2e] truncate">
              {vehicle.publicRateUsd
                ? `$${vehicle.publicRateUsd.toLocaleString("en-US")} USD`
                : "Request a Quote"}
            </strong>
          </div>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="shrink-0 rounded-full bg-[#0f766e] hover:bg-[#0d5c56] px-5 py-2.5 text-xs font-extrabold text-white shadow-xs"
          >
            Request a Quote &rarr;
          </button>
        </div>
      </div>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Request quote for ${vehicle.name}`}
          onClick={() => setOpen(false)}
          className="lg:hidden fixed inset-0 z-50 bg-[#0f1c2e]/70 backdrop-blur-xs flex items-end justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-h-[90svh] overflow-y-auto rounded-t-3xl bg-[#f4f7f9] p-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 px-1">
              <strong className="text-sm font-extrabold text-[#0f1c2e]">
                {vehicle.name}
              </strong>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close booking drawer"
                className="h-8 w-8 rounded-full bg-white border border-slate-200 text-[#0f1c2e] font-bold grid place-items-center"
              >
                &times;
              </button>
            </div>
            <VehicleBookingSidebar vehicle={vehicle} settings={settings} />
          </div>
        </div>
      )}
    </>
  );
}
