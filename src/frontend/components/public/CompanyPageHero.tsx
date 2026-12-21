import Link from "next/link";
import type { ReactNode } from "react";

export default function CompanyPageHero({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  children?: ReactNode;
}) {
  return (
    <div className="bg-[#f4f7f9] pb-16">
      <section className="bg-[#0f1c2e] text-white py-14 border-b border-slate-800">
        <div className="mx-auto max-w-[1160px] px-6 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#5eead4]">
            <Link href="/" className="hover:underline">
              Home
            </Link>
            <span>/</span>
            <span>{eyebrow}</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold leading-tight">
            {title}
          </h1>
          <p className="max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed">
            {subtitle}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1160px] px-6 pt-10">{children}</div>
    </div>
  );
}
