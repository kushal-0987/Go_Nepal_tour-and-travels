"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Phone, X } from "lucide-react";

const MOBILE_NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/popular", label: "Popular Tours & Treks" },
  { href: "/destinations", label: "All Destinations" },
  { href: "/tours/nepal", label: "Nepal Tours" },
  { href: "/tours/india", label: "India Tours" },
  { href: "/tours/tibet", label: "Tibet Tours" },
  { href: "/tours/kailash", label: "Kailash Tours" },
  { href: "/provinces", label: "Explore by Province" },
  { href: "/hotels", label: "Hotels & Stays" },
  { href: "/vehicle-rental", label: "Vehicle Rental" },
  { href: "/compare", label: "Compare Packages" },
  { href: "/journal", label: "Traveler Blogs" },
  { href: "/guides", label: "Travel Guides" },
  { href: "/account", label: "My Account" },
];

export default function SubpageMobileMenu() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <a
        href="tel:+9779823456678"
        aria-label="Call +977 9823456678"
        className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0f1c2e] transition-colors hover:border-[#0f766e] hover:text-[#0f766e]"
      >
        <Phone className="h-4 w-4" />
      </a>

      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open navigation menu"
        className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0f1c2e] transition-colors hover:border-[#0f766e] hover:text-[#0f766e] cursor-pointer"
      >
        <Menu className="h-4 w-4" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={() => setOpen(false)}
        >
          <div
            className="absolute right-0 top-0 bottom-0 flex w-[82vw] max-w-[320px] flex-col bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <span className="font-heading text-base font-bold text-[#0f1c2e]">
                Navigation
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
              {MOBILE_NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#0f1c2e] hover:bg-[#eef8f6] hover:text-[#0f766e] transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="border-t border-slate-200 p-4 space-y-2 bg-slate-50">
              <a
                href="tel:+9779823456678"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0f766e] px-4 py-2.5 text-xs font-bold text-white"
              >
                <Phone className="h-3.5 w-3.5" />
                Call +977 9823456678
              </a>
              <a
                href="https://wa.me/9779823456678"
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#25D366] bg-white px-4 py-2.5 text-xs font-bold text-[#128C7E]"
              >
                WhatsApp Us
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
