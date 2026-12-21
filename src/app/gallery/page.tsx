import { connection } from "next/server";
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
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {photos.map((p) => (
            <figure
              key={p.id}
              className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm group"
            >
              <div className="h-60 overflow-hidden bg-slate-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.imageUrl}
                  alt={p.title}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <figcaption className="p-4">
                <strong className="block text-sm font-bold text-[#0f1c2e]">
                  {p.title}
                </strong>
                <span className="block text-xs text-[#0f766e] font-semibold mt-0.5">
                  {p.location}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </CompanyPageHero>
    </PublicSubpageShell>
  );
}
