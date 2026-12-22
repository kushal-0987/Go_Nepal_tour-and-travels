import Link from "next/link";
import type { ReactNode } from "react";

const COMPANY_NAV_LINKS = [
  { href: "/about", label: "About Us" },
  { href: "/team", label: "Our Team" },
  { href: "/vision", label: "Our Vision" },
  { href: "/why-go-nepal", label: "Why Go Nepal" },
  { href: "/responsible-travel", label: "Responsible Travel" },
  { href: "/legal-documents", label: "Legal Documents" },
  { href: "/gallery", label: "Photo Gallery" },
  { href: "/reviews", label: "Google Reviews" },
  { href: "/payment-details", label: "Payment Details" },
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/privacy", label: "Privacy Policy" },
];

export default function CompanyPageHero({
  eyebrow,
  title,
  subtitle,
  heroImage = "/images/about-hero-himalaya.jpg",
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  heroImage?: string;
  children?: ReactNode;
}) {
  return (
    <div className="bg-[#f7f8f5] pb-20">
      <section className="relative overflow-hidden bg-[#0f1c2e] text-white py-16 sm:py-20 border-b border-slate-800">
        {/* Background photo with deep editorial gradient */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={heroImage}
          alt={title}
          className="absolute inset-0 h-full w-full object-cover object-center opacity-45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0f1c2e] via-[#0f1c2e]/88 to-[#0f1c2e]/55"
        />

        <div className="relative z-10 mx-auto max-w-[1160px] px-6 space-y-3.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#5eead4]">
            <Link href="/" className="hover:underline">
              Home
            </Link>
            <span>/</span>
            <span>{eyebrow}</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold leading-tight max-w-3xl">
            {title}
          </h1>
          <p className="max-w-2xl text-sm sm:text-base text-slate-200 leading-relaxed">
            {subtitle}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1160px] px-6 pt-12">{children}</div>

      {/* Unified Company & Trust Directory Strip */}
      <section className="mx-auto max-w-[1160px] px-6 mt-16 pt-8 border-t border-slate-200/90">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#0f766e]">
            Go Nepal Expedition &bull; Company &amp; Trust
          </span>
          <Link
            href="/destinations"
            className="text-xs font-bold text-[#0f766e] hover:underline"
          >
            Explore All Expeditions &rarr;
          </Link>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-slate-600">
          {COMPANY_NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:text-[#0f766e] transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
