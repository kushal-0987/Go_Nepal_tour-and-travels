"use client";

import TripSectionNavClient from "@/frontend/components/public/TripSectionNavClient";
import TripScrollRailClient from "@/frontend/components/public/TripScrollRailClient";

export default function SectionNavigation() {
  const sections = [
    { id: "about", label: "Overview" },
    { id: "highlights", label: "Highlights" },
    { id: "itinerary", label: "Itinerary" },
    { id: "departures", label: "Fixed Departures" },
    { id: "pricing", label: "Costing" },
    { id: "inclusions", label: "Included & Excluded" },
    { id: "preparation", label: "Preparation & Terms" },
    { id: "gallery", label: "Gallery" },
  ];

  return (
    <>
      <TripSectionNavClient tabs={sections} />
      <TripScrollRailClient tabs={sections} />
    </>
  );
}
