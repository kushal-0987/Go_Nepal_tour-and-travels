import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import "@/frontend/styles/globals.css";
import { getSiteSettings } from "@/backend/lib/data";
import {
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
  getSiteUrl,
} from "@/backend/lib/seo";
import { GoogleAnalytics } from "@/frontend/components/analytics/GoogleAnalytics";
import GoogleTranslateMount from "@/frontend/components/public/GoogleTranslateMount";
import WhatsAppFloatButton from "@/frontend/components/public/WhatsAppFloatButton";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const siteUrl = getSiteUrl();
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default:
        "Go Nepal | Nepal Trekking, Tours, India, Tibet, Kailash, Hotels & Vehicle Rental",
      template: `%s | Go Nepal`,
    },
    description:
      "GoNepal Tours and Travel Pvt. Ltd. — Verified Nepal trekking, cultural & pilgrimage tours across all 7 provinces, India, Tibet & Mount Kailash packages, hotels, and private vehicle rental.",
    alternates: {
      canonical: siteUrl,
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: "GoNepal Tours and Travel Pvt. Ltd.",
      url: siteUrl,
      title:
        "Go Nepal | Nepal Trekking, Tours, India, Tibet, Kailash, Hotels & Vehicle Rental",
      description:
        "Verified Nepal trekking, cultural & pilgrimage tours across all 7 provinces, India, Tibet & Mount Kailash packages, hotels, and private vehicle rental.",
    },
    verification: {
      ...(settings.googleSiteVerification
        ? { google: settings.googleSiteVerification }
        : {}),
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const settings = await getSiteSettings();

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Noto+Sans+Devanagari:wght@400;500;600;700;800&family=Noto+Sans+SC:wght@400;500;700&family=Playfair+Display:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased bg-white text-[#0f1c2e]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(buildOrganizationJsonLd(settings)),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(buildWebSiteJsonLd(settings)),
          }}
        />
        <GoogleAnalytics
          gaMeasurementId={settings.gaMeasurementId}
          gtmContainerId={settings.gtmContainerId}
        />
        <GoogleTranslateMount />
        {children}
        <Suspense fallback={null}>
          <WhatsAppFloatButton phone={settings.whatsappNumber || "9779823456678"} />
        </Suspense>
      </body>
    </html>
  );
}
