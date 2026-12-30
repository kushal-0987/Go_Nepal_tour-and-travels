import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import CustomerAuthShell from "@/frontend/components/auth/CustomerAuthShell";
import CustomerLoginClient from "@/frontend/components/auth/CustomerLoginClient";

export const metadata: Metadata = {
  title: "Traveler Sign In",
  robots: { index: false, follow: false },
};

export default function CustomerLoginPage() {
  return (
    <CustomerAuthShell
      eyebrow="Traveler Portal"
      title="Welcome Back"
      subtitle="Access your Himalayan expedition bookings, inquiries, and travel documents."
      footer={
        <div className="rounded-2xl border-2 border-[#0f766e]/25 bg-[#eef8f6] px-5 py-4 text-center shadow-sm">
          <p className="text-base sm:text-lg font-extrabold text-[#0f1c2e]">
            New traveler?
          </p>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
            First time here? Sign up to manage bookings, inquiries &amp; saved trips.
          </p>
          <Link
            href="/signup"
            className="mt-3 inline-flex w-full items-center justify-center rounded-xl bg-[#0f766e] px-5 py-3 text-sm sm:text-base font-bold text-white shadow-md shadow-[#0f766e]/20 transition-all hover:bg-[#115e59] hover:shadow-lg"
          >
            Create your account →
          </Link>
        </div>
      }
    >
      <Suspense
        fallback={
          <div className="py-10 text-center text-xs text-stone-500">
            Loading sign-in form...
          </div>
        }
      >
        <CustomerLoginClient />
      </Suspense>
    </CustomerAuthShell>
  );
}
