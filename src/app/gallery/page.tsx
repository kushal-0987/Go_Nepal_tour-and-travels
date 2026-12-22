import { connection } from "next/server";
import Link from "next/link";
import type { Metadata } from "next";
import { getPublishedGalleryItems } from "@/backend/lib/data";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import CompanyPageHero from "@/frontend/components/public/CompanyPageHero";

export const instant = false;

export const metadata: Metadata = {
  title: "Photo Gallery | Go Nepal Expedition",
  description:
    "Real trail photography from Everest Base Camp, Annapurna Sanctuary, Manaslu, Upper Mustang, and Kathmandu Valley.",
};

const DEFAULT_GALLERY = [
  { id: "g1", title: "Everest Base Camp & Khumbu Glacier", location: "Khumbu, 5,364m", imageUrl: "/assets/everest_ebc.jpg" },
  { id: "g2", title: "Annapurna Sanctuary Amphitheater", location: "Annapurna, 4,130m", imageUrl: "/assets/annapurna_abc.jpg" },
  { id: "g3", title: "Manaslu Circuit Alpine Approach", location: "Gorkha, 5,106m", imageUrl: "/assets/manaslu.jpg" },
  { id: "g4", title: "Langtang Valley & Kyanjin Gompa", location: "Rasuwa, 3,870m", imageUrl: "/assets/langtang.jpg" },
  { id: "g5", title: "Upper Mustang Walled Kingdom", location: "Lo Manthang, 3,840m", imageUrl: "/assets/mustang-vip.jpg" },
  { id: "g6", title: "Boudhanath Stupa at Dawn", location: "Kathmandu Valley", imageUrl: "/assets/stupa-boudhanath.jpg" },
  { id: "g7", title: "Everest Helicopter Landing Flight", location: "Kala Patthar, 5,545m", imageUrl: "/assets/heli-everest.jpg" },
  { id: "g8", title: "Gokyo Turquoise Glacial Lakes", location: "Khumbu, 4,790m", imageUrl: "/images/trips/gokyo.jpg" },
  { id: "g9", title: "Ama Dablam Southwest Ridge", location: "Khumbu, 6,812m", imageUrl: "/images/trips/hero-ama-dablam.jpg" },
];

export default async function GalleryPage() {
  await connection();
  const dbPhotos = await getPublishedGalleryItems();
  const photos =
    dbPhotos.length > 0
      ? dbPhotos.map((p) => ({
          id: p.id,
          title: p.title,
          location: p.location || p.category || "Nepal Himalaya",
          imageUrl: p.imageUrl,
        }))
      : DEFAULT_GALLERY;

  return (
    <PublicSubpageShell>
      <CompanyPageHero
        eyebrow="Photo Gallery"
        title="Himalayan Trail & Summit Gallery"
        subtitle="Captured along the trails of Everest, Annapurna, Manaslu, Langtang, and Upper Mustang by our expedition leaders and guests."
        heroImage="/images/trips/gokyo.jpg"
      >
        {/* Full-Bleed Editorial Photo Grid (No White Box Frames) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {photos.map((p, idx) => (
            <figure
              key={p.id}
              className={`group relative overflow-hidden rounded-2xl bg-slate-900 shadow-md ${
                idx === 0 ? "sm:col-span-2 lg:col-span-2 h-80" : "h-72"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.imageUrl}
                alt={p.title}
                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0b1320]/90 via-[#0b1320]/20 to-transparent"
              />
              <figcaption className="absolute inset-x-0 bottom-0 p-5">
                <span className="inline-block text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                  {p.location}
                </span>
                <strong className="block font-serif text-lg font-bold text-white leading-snug mt-0.5">
                  {p.title}
                </strong>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-10 pt-8 border-t border-slate-200/90 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-slate-600">
            Ready to experience these trails in person with our Sherpa team?
          </p>
          <Link
            href="/destinations"
            className="rounded-full bg-[#0f766e] hover:bg-[#115e59] px-6 py-2.5 text-xs font-bold text-white transition-colors"
          >
            Browse All Expeditions &rarr;
          </Link>
        </div>
      </CompanyPageHero>
    </PublicSubpageShell>
  );
}
