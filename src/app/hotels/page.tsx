import type { Metadata } from "next";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import HotelsLandingClient from "@/frontend/components/public/HotelsLandingClient";
import { getHotelNavData, getHotelsDirectory } from "@/backend/lib/hotels/queries";

export const instant = false;

export const metadata: Metadata = {
  title: "Hotels & Stays — Nepal, India, Tibet & Kailash",
  description:
    "Browse verified hotels, heritage resorts, jungle lodges, and mountain stays across Nepal, India, Tibet, and Mount Kailash — connected to Go Nepal itineraries.",
  keywords: [
    "Nepal hotels",
    "Kathmandu hotels",
    "Pokhara resorts",
    "Mustang luxury lodge",
    "Vrindavan hotels",
    "Lhasa hotels",
    "Mount Kailash stays",
  ],
  alternates: { canonical: "https://gonepaltravels.com/hotels" },
  openGraph: {
    type: "website",
    title: "Hotels & Stays — Nepal, India, Tibet & Kailash | Go Nepal",
    description:
      "Browse verified hotels, heritage resorts, jungle lodges, and mountain stays across Nepal, India, Tibet, and Mount Kailash.",
    url: "https://gonepaltravels.com/hotels",
  },
  twitter: {
    card: "summary_large_image",
    title: "Hotels & Stays — Nepal, India, Tibet & Kailash | Go Nepal",
    description:
      "Browse verified hotels, heritage resorts, jungle lodges, and mountain stays across Nepal, India, Tibet, and Mount Kailash.",
  },
};

export default async function HotelsLandingPage() {
  const [directory, navCountries] = await Promise.all([
    getHotelsDirectory(),
    getHotelNavData(),
  ]);

  return (
    <PublicSubpageShell>
      <HotelsLandingClient
        hotels={directory.hotels}
        navCountries={navCountries}
        categories={directory.categories}
        localities={directory.localities}
      />
    </PublicSubpageShell>
  );
}
