import type { KailashRouteRecord } from "@/backend/data/kailash-mansarovar";

export default function AdditionalExpenses({
  route,
}: {
  route: KailashRouteRecord;
}) {
  return (
    <section
      id="additional-expenses"
      className="scroll-mt-36 border-t-2 border-slate-300 pt-10 space-y-5"
    >
      <div className="border-l-4 border-[#0f766e] pl-4">
        <span className="text-xs font-extrabold uppercase tracking-widest text-[#d97724]">
          Optional On-Ground Costs (Outside Package)
        </span>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e] mt-0.5">
          Additional Expenses during Parikrama
        </h2>
      </div>

      <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
        {route.additionalExpensesAdvisory}
      </p>

      {/* Clear Hairline-Divided Alternating Expense Rows */}
      <div className="divide-y divide-slate-300/90 border-y-2 border-slate-300">
        {route.additionalExpenses.map((exp, idx) => (
          <div
            key={exp.name}
            className={`px-4 py-4 grid grid-cols-1 sm:grid-cols-[1.6fr_0.5fr_0.7fr_1.2fr] gap-2 sm:gap-4 items-start text-sm ${
              idx % 2 === 1 ? "bg-[#eef6f5]" : "bg-white"
            }`}
          >
            <div className="flex items-start gap-2.5">
              <span className="mt-2 h-2 w-2 rounded-full bg-[#e08b3e] shrink-0" />
              <div>
                <strong className="block font-bold text-[#0f1c2e]">
                  {exp.name}
                </strong>
                <span className="text-xs text-slate-500">
                  {exp.description}
                </span>
              </div>
            </div>
            <div className="text-xs font-bold text-slate-500 sm:pt-0.5">
              {exp.currency}
            </div>
            <div className="font-extrabold text-[#0f766e] whitespace-nowrap sm:pt-0.5">
              {exp.cost}
            </div>
            <div className="text-xs text-slate-600 leading-relaxed sm:pt-0.5">
              {exp.conditions}
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs sm:text-[13px] italic text-slate-500 leading-relaxed pt-1">
        {route.currencyConversionNote}
      </p>
    </section>
  );
}
