import Link from "next/link";
import type { ReactNode } from "react";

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

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/account"
              className="hidden sm:inline-flex whitespace-nowrap rounded-full border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:border-[#0f766e] hover:text-[#0f766e] transition-colors"
            >
              My Account
            </Link>
            <Link
              href="/destinations"
              className="whitespace-nowrap rounded-full bg-[#0f766e] hover:bg-[#115e59] px-5 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-colors"
            >
              Tours &amp; Treks
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 bg-white py-10">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-6 px-6 text-xs text-slate-600">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/Logo-dark.png"
              alt="Go Nepal Expedition"
              className="h-9 w-auto object-contain"
            />
            <span className="font-bold text-[#0f1c2e]">
              Go Nepal Expedition &bull; Thamel, Kathmandu
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-5 font-semibold">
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
            <Link href="/admin" className="hover:text-[#0f766e]">
              Admin Portal
            </Link>
          </div>
          <div>&copy; 2027 Go Nepal Expedition</div>
        </div>
      </footer>
    </div>
  );
}
