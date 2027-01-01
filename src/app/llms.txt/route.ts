import { NextResponse } from "next/server";
import prisma from "@/backend/lib/prisma";
import { nprToUsd } from "@/backend/lib/booking";
import {
  getDestinationTaxonomy,
  getPublishedJournalPosts,
  getPublishedTrips,
  getSiteSettings,
} from "@/backend/lib/data";
import { getSiteUrl } from "@/backend/lib/seo";

export async function GET() {
  const base = getSiteUrl();
  const [settings, taxonomy, trips, posts, guides] = await Promise.all([
    getSiteSettings(),
    getDestinationTaxonomy(),
    getPublishedTrips(),
    getPublishedJournalPosts(),
    prisma.travelGuide
      .findMany({
        where: { isPublished: true },
        orderBy: [{ updatedAt: "desc" }],
        select: { slug: true, title: true, subtitle: true },
      })
      .catch(() => []),
  ]);

  const lines: string[] = [
    `# ${settings.siteName}`,
    "",
    `> ${settings.defaultMetaDescription}`,
    "",
    `- Website: ${base}`,
    `- Company: ${settings.siteName || "GoNepal Tours and Travel Pvt. Ltd."}`,
    `- Office: ${settings.officeAddress || "Shainen Marge, Bobe Planning, Bhaktapur, Nepal"}`,
    `- Phone / WhatsApp: ${settings.contactPhone || "+977 9823456678"}`,
    `- Secondary Contacts: +977 9851138342, +977 9706258885`,
    `- Email: ${settings.contactEmail || "info@gonepaltravels.com"}`,
    `- Languages: English, Hindi, Nepali, Chinese`,
    `- Full AI Knowledge Base: ${base}/llms-full.txt`,
    "",
    "## Core Pages",
    `- [Home](${base}/): Featured tours, trekking regions, provinces, hotels, vehicle rental, and reviews`,
    `- [Destinations](${base}/destinations): Filterable catalog across Nepal, India, Tibet, Kailash & Bhutan`,
    `- [Popular Tours & Treks](${base}/popular): Top-requested Nepal, India, Tibet & Bhutan experiences`,
    `- [Explore by Province](${base}/provinces): All 7 official provinces of Nepal (Koshi, Madhesh, Bagmati, Gandaki, Lumbini, Karnali, Sudurpashchim)`,
    `- [Nepal Tours](${base}/tours/nepal): Cultural heritage, wildlife safaris, pilgrimages & treks across Nepal`,
    `- [India Tours](${base}/tours/india): Delhi, Kurukshetra, Jaipur, Mathura, Vrindavan, Ayodhya & Varanasi circuits`,
    `- [Tibet Tours](${base}/tours/tibet): Lhasa, Shigatse, Gyantse, Yamdrok & Everest North Base Camp`,
    `- [Kailash Tours](${base}/tours/kailash): Mount Kailash & Lake Manasarovar pilgrimage packages`,
    `- [Hotels & Stays](${base}/hotels): Real verified hotels, resorts, jungle lodges & mountain stays`,
    `- [Vehicle Rental](${base}/vehicle-rental): Private cars, jeeps, Hiace vans, Coasters & tourist buses in Nepal`,
    `- [Compare Packages](${base}/compare): Side-by-side comparison of tours and treks`,
    `- [Travel Guides](${base}/guides): Packing lists, permit guides, altitude safety & planning tips`,
    `- [Journal / Blog](${base}/journal): Field reports and destination articles`,
    `- [Payment Details](${base}/payment-details): Official bank & payment procedure`,
    `- [Photo Gallery](${base}/gallery): Real destination photography`,
    "",
  ];

  if (taxonomy.countries.length > 0) {
    lines.push("## Destinations by Country");
    for (const c of taxonomy.countries.filter((x) => x.isActive !== false)) {
      lines.push(
        `- [${c.name}](${base}/destinations/country/${c.slug}): ${c.blurb || `Guided trekking and tours in ${c.name}`}`
      );
    }
    lines.push("");
  }

  if (taxonomy.regions.length > 0) {
    lines.push("## Trekking Regions");
    for (const r of taxonomy.regions.filter((x) => x.isActive !== false)) {
      lines.push(
        `- [${r.name}](${base}/destinations/region/${r.slug}): ${r.blurb || `Routes in the ${r.name} region`}`
      );
    }
    lines.push("");
  }

  if (trips.length > 0) {
    lines.push("## Featured & Published Trips");
    for (const t of trips.slice(0, 40)) {
      const usd = nprToUsd(t.price, t.priceUsd);
      lines.push(
        `- [${t.name}](${base}/destinations/${t.slug}): ${t.days} days, max ${t.maxAltitude.toLocaleString("en-US")}m, ${t.difficulty}, from $${usd.toLocaleString("en-US")} USD — ${t.tagline}`
      );
    }
    lines.push("");
  }

  if (guides.length > 0) {
    lines.push("## Travel Guides");
    for (const g of guides) {
      lines.push(
        `- [${g.title}](${base}/guides/${g.slug}): ${g.subtitle || "Practical Himalayan travel guide"}`
      );
    }
    lines.push("");
  }

  if (posts.length > 0) {
    lines.push("## Field Journal & Blog Articles");
    for (const p of posts.slice(0, 30)) {
      lines.push(
        `- [${p.title}](${base}/journal/${p.slug}): ${p.excerpt}`
      );
    }
    lines.push("");
  }

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
