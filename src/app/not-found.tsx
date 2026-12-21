import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#f4f7f9] flex items-center justify-center px-6 py-20 text-center">
      <div className="max-w-md rounded-3xl bg-white p-10 shadow-lg border border-slate-200/70 space-y-5">
        <span className="inline-block rounded-full bg-[#eaf2f4] px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#0f766e]">
          404 • Trail Off Route
        </span>
        <h1 className="font-serif text-4xl font-bold text-[#0f1c2e]">
          Trailhead Not Found
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          The Himalayan route or page you requested may have moved. Return to basecamp or browse our active trekking packages.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="rounded-full bg-[#0f766e] hover:bg-[#115e59] px-6 py-2.5 text-sm font-bold text-white transition-colors"
          >
            Back to Home
          </Link>
          <Link
            href="/destinations"
            className="rounded-full border border-[#0f766e] px-6 py-2.5 text-sm font-bold text-[#0f766e] hover:bg-[#eaf2f4] transition-colors"
          >
            Browse All Treks
          </Link>
        </div>
      </div>
    </main>
  );
}
