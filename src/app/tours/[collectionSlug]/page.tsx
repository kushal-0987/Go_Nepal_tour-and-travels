import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import "@/frontend/styles/go-nepal.css";
import {
  getCollectionPageData,
  getNavCollections,
} from "@/backend/lib/collections";
import { getProvincesDiscoveryPayload } from "@/backend/lib/provinces";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import CollectionLandingClient from "@/frontend/components/public/CollectionLandingClient";
import ProvinceStepExplorer from "@/frontend/components/public/ProvinceStepExplorer";

const ALLOWED_COLLECTIONS = ["nepal", "india", "tibet", "kailash"] as const;

export function generateStaticParams() {
  return ALLOWED_COLLECTIONS.map((collectionSlug) => ({ collectionSlug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ collectionSlug: string }>;
}): Promise<Metadata> {
  const { collectionSlug } = await params;
  const collection = await getCollectionPageData(collectionSlug);
  if (!collection) {
    return { title: "Tours | Go Nepal" };
  }
  return {
    title: collection.metaTitle || `${collection.title} | Go Nepal`,
    description: collection.metaDescription || collection.description,
    alternates: { canonical: `/tours/${collection.slug}` },
  };
}

async function CollectionPageContent({
  collectionSlug,
}: {
  collectionSlug: string;
}) {
  const [collection, navCollections, provinces] = await Promise.all([
    getCollectionPageData(collectionSlug),
    getNavCollections(),
    collectionSlug === "nepal" ? getProvincesDiscoveryPayload() : Promise.resolve([]),
  ]);

  if (!collection) {
    notFound();
  }

  const otherCollections = navCollections
    .filter((c) => c.slug !== collection.slug)
    .map((c) => ({ slug: c.slug, title: c.title, shortLabel: c.shortLabel }));

  return (
    <>
      <CollectionLandingClient
        collection={collection}
        otherCollections={otherCollections}
      />

      {collection.slug === "nepal" && provinces.length > 0 && (
        <section
          id="explore-by-province"
          className="mx-auto max-w-[1280px] px-4 sm:px-6 pb-16"
          aria-label="Explore Nepal by Province"
        >
          <div className="mb-6 text-center">
            <span className="inline-block rounded-full bg-[#e6f4f1] px-4 py-1 text-[11px] font-bold uppercase tracking-widest text-[#0f5c52]">
              All Seven Provinces of Nepal
            </span>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e]">
              Explore by Province
            </h2>
          </div>
          <ProvinceStepExplorer provinces={provinces} syncUrlQuery={false} />
        </section>
      )}
    </>
  );
}

export default async function ToursCollectionPage({
  params,
}: {
  params: Promise<{ collectionSlug: string }>;
}) {
  const { collectionSlug } = await params;

  return (
    <PublicSubpageShell>
      <Suspense
        fallback={
          <div className="mx-auto max-w-[1280px] px-4 py-20 text-center text-sm text-slate-500">
            Loading tour collection...
          </div>
        }
      >
        <CollectionPageContent collectionSlug={collectionSlug} />
      </Suspense>
    </PublicSubpageShell>
  );
}
