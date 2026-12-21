import type { KailashRouteRecord } from "@/backend/data/kailash-mansarovar";

export default function PricingSection({
  route,
}: {
  route: KailashRouteRecord;
}) {
  return (
    <section
      id="pricing"
      className="scroll-mt-40 border-t border-slate-200/80 pt-9 space-y-5"
    >
      <div>
        <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#0f766e]">
          Route {route.code} &middot; Package Tariff Structure
        </span>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e] mt-0.5">
          Pricing &amp; Group Categories
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
          Tariffs vary by pilgrim nationality (Indian Nationals vs. NRIs /
          Foreign Nationals) and group size bracket. Request a formal quotation
          for your preferred 2027 batch below.
        </p>
      </div>

      {/* Desktop Table */}
      <div className="hidden sm:block rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="bg-[#0f1c2e] text-white">
            <tr>
              <th className="p-3.5 font-bold uppercase tracking-wider text-[11px]">
                Nationality Category
              </th>
              <th className="p-3.5 font-bold uppercase tracking-wider text-[11px]">
                Group Bracket
              </th>
              <th className="p-3.5 font-bold uppercase tracking-wider text-[11px]">
                Package Tariff
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {route.pricingDimensions.map((dim) => (
              <tr key={dim.id} className="bg-white">
                <td className="p-4 font-extrabold text-[#0f1c2e] align-top">
                  {dim.nationalityCategory}
                </td>
                <td className="p-4 text-slate-700 align-top">
                  <strong className="block font-bold text-[#0f1c2e]">
                    {dim.groupBracket}
                  </strong>
                  {dim.notes && (
                    <span className="block text-[11px] text-slate-500 mt-1 leading-relaxed">
                      {dim.notes}
                    </span>
                  )}
                </td>
                <td className="p-4 align-top">
                  {route.publicPricingApproved && dim.publicApprovedRate ? (
                    <strong className="text-sm font-extrabold text-[#0f766e]">
                      {dim.publicApprovedRate}
                    </strong>
                  ) : (
                    <a
                      href="#booking-enquiry"
                      className="inline-flex items-center rounded-full bg-[#eaf4f2] hover:bg-[#0f766e] text-[#0f766e] hover:text-white px-3.5 py-1.5 text-xs font-bold transition-colors"
                    >
                      Request Current Pricing &rarr;
                    </a>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Pricing Cards (No Horizontal Scroll) */}
      <div className="sm:hidden space-y-3">
        {route.pricingDimensions.map((dim) => (
          <div
            key={dim.id}
            className="rounded-xl border border-slate-200 bg-[#f4f7f9] p-4 space-y-2"
          >
            <span className="inline-block rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#0f766e]">
              {dim.nationalityCategory}
            </span>
            <strong className="block text-sm font-bold text-[#0f1c2e]">
              {dim.groupBracket}
            </strong>
            {dim.notes && (
              <p className="text-xs text-slate-600 leading-relaxed">
                {dim.notes}
              </p>
            )}
            <div className="pt-1">
              {route.publicPricingApproved && dim.publicApprovedRate ? (
                <strong className="text-base font-extrabold text-[#0f766e]">
                  {dim.publicApprovedRate}
                </strong>
              ) : (
                <a
                  href="#booking-enquiry"
                  className="inline-flex items-center justify-center w-full rounded-full bg-[#0f766e] text-white px-4 py-2 text-xs font-bold"
                >
                  Request Current Pricing &rarr;
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Pricing Conditions */}
      <div className="rounded-xl bg-[#f4f7f9] border border-slate-200/80 p-4 space-y-2">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0f1c2e]">
          Important Pricing Conditions
        </h3>
        <ul className="space-y-1.5 text-xs text-slate-600 leading-relaxed">
          {route.pricingConditions.map((cond, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="text-[#0f766e] font-bold">&bull;</span>
              <span>{cond}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
