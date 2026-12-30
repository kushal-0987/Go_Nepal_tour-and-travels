import Link from "next/link";
import type { ReactNode } from "react";
import LanguageSwitcher from "@/frontend/components/public/LanguageSwitcher";
import SubpageMobileMenu from "@/frontend/components/public/SubpageMobileMenu";

export default function PublicSubpageShell({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7f9] text-[#0f1c2e] font-sans">
      <header className="sticky top-0 z-40 h-[73px] border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1320px] items-center justify-between gap-6 px-6">
          <Link href="/" className="flex items-center gap-3 shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/Logo-dark.png"
              alt="Go Nepal Expedition"
              className="h-10 w-auto object-contain"
            />
          </Link>

          <nav className="hidden lg:flex items-center gap-6 text-[12px] font-bold uppercase tracking-wider text-slate-600">
            <Link
              href="/"
              className="whitespace-nowrap hover:text-[#0f766e] transition-colors"
            >
              Home
            </Link>
            <Link
              href="/popular"
              className="whitespace-nowrap hover:text-[#0f766e] transition-colors"
            >
              Popular
            </Link>
            <Link
              href="/destinations"
              className="whitespace-nowrap hover:text-[#0f766e] transition-colors"
            >
              Destinations
            </Link>
            <Link
              href="/hotels"
              className="whitespace-nowrap hover:text-[#0f766e] transition-colors"
            >
              Hotels
            </Link>
            <Link
              href="/vehicle-rental"
              className="whitespace-nowrap hover:text-[#0f766e] transition-colors"
            >
              Vehicle Rental
            </Link>
            <Link
              href="/compare"
              className="whitespace-nowrap hover:text-[#0f766e] transition-colors"
            >
              Compare
            </Link>
            <Link
              href="/journal"
              className="whitespace-nowrap hover:text-[#0f766e] transition-colors"
            >
              Traveler Blogs
            </Link>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageSwitcher variant="light" compact />
            <SubpageMobileMenu />
            <Link
              href="/account"
              className="hidden sm:inline-flex whitespace-nowrap rounded-full border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:border-[#0f766e] hover:text-[#0f766e] transition-colors"
            >
              My Account
            </Link>
            <Link
              href="/destinations"
              className="hidden sm:inline-flex whitespace-nowrap rounded-full bg-[#0f766e] hover:bg-[#115e59] px-5 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-colors"
            >
              Tours &amp; Treks
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 bg-white py-10">
        <div className="mx-auto max-w-[1320px] px-6 space-y-6 text-xs text-slate-600">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="space-y-1.5">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/Logo-dark.png"
                  alt="GoNepal Tours and Travel Pvt. Ltd."
                  className="h-9 w-auto object-contain"
                />
                <span className="font-bold text-sm text-[#0f1c2e]">
                  GoNepal Tours and Travel Pvt. Ltd.
                </span>
              </div>
              <p className="text-slate-600">
                Shainen Marge, Bobe Planning, Bhaktapur, Nepal
              </p>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <a
                  href="https://wa.me/9779823456678"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-[#0f766e] hover:underline"
                >
                  WhatsApp / Primary: +977 9823456678
                </a>
                <span className="text-slate-300">|</span>
                <a
                  href="mailto:info@gonepaltravels.com"
                  className="font-semibold text-slate-700 hover:text-[#0f766e]"
                >
                  info@gonepaltravels.com
                </a>
              </p>
              <p className="text-[11.5px] text-slate-500">
                Alt. Contact:{" "}
                <a href="tel:+9779851138342" className="hover:text-[#0f766e]">
                  +977 9851138342
                </a>
                {" · "}
                <a href="tel:+9779706258885" className="hover:text-[#0f766e]">
                  +977 9706258885
                </a>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 font-semibold pt-1">
              <Link href="/" className="hover:text-[#0f766e]">
                Home
              </Link>
              <Link href="/popular" className="hover:text-[#0f766e]">
                Popular
              </Link>
              <Link href="/destinations" className="hover:text-[#0f766e]">
                All Packages
              </Link>
              <Link href="/hotels" className="hover:text-[#0f766e]">
                Hotels &amp; Stays
              </Link>
              <Link href="/vehicle-rental" className="hover:text-[#0f766e]">
                Vehicle Rental
              </Link>
              <Link href="/journal" className="hover:text-[#0f766e]">
                Traveler Blogs
              </Link>
              <Link href="/guides" className="hover:text-[#0f766e]">
                Travel Guides
              </Link>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 flex flex-wrap items-center justify-between gap-3 text-[11.5px] text-slate-500">
            <span>GoNepal Tours and Travel Pvt. Ltd. · Bhaktapur, Nepal</span>
            <div className="flex items-center gap-3">
              <a
                href="https://www.instagram.com/go_nepal_travel"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-slate-600 hover:text-[#0f766e]"
              >
                Instagram
              </a>
              <span className="text-slate-300">|</span>
              <a
                href="https://www.facebook.com/GoNepalTravel"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-slate-600 hover:text-[#0f766e]"
              >
                Facebook
              </a>
            </div>
            <span>&copy; 2026 GoNepal Tours and Travel Pvt. Ltd.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
