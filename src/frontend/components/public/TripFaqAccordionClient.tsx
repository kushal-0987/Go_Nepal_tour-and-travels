"use client";

import { useState } from "react";

export interface FaqAccordionItem {
  id: string;
  question: string;
  answer: string;
}

export default function TripFaqAccordionClient({
  faqs,
  title = "Frequently Asked Questions",
}: {
  faqs: FaqAccordionItem[];
  title?: string;
}) {
  const [openId, setOpenId] = useState<string>(faqs[0]?.id ?? "");

  if (faqs.length === 0) return null;

  return (
    <div
      id="faqs"
      className="scroll-mt-40 rounded-3xl bg-white p-7 sm:p-8 border border-slate-200/80 shadow-xs space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#0f766e]">
            Got Questions?
          </span>
          <h2 className="font-serif text-3xl font-bold text-[#0f1c2e] mt-0.5">
            {title}
          </h2>
        </div>
        <span className="rounded-full bg-[#eaf4f2] px-3 py-1 text-xs font-bold text-[#0f766e]">
          {faqs.length} {faqs.length === 1 ? "Question" : "Questions"}
        </span>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, idx) => {
          const isOpen = openId === faq.id;
          return (
            <div
              key={faq.id}
              className={`rounded-2xl border transition-colors overflow-hidden ${
                isOpen
                  ? "border-[#0f766e]/35 bg-white shadow-2xs"
                  : "border-slate-200/80 bg-[#f4f7f9] hover:border-[#0f766e]/25"
              }`}
            >
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? "" : faq.id)}
                aria-expanded={isOpen}
                className="w-full flex items-center justify-between gap-3.5 px-5 py-4 text-left cursor-pointer"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    className={`mt-0.5 shrink-0 rounded-lg px-2.5 py-1 font-sans text-xs font-extrabold tracking-tight ${
                      isOpen
                        ? "bg-[#0f766e] text-white"
                        : "bg-[#eaf4f2] text-[#0f766e]"
                    }`}
                  >
                    Q.{idx + 1}
                  </span>
                  <h3 className="text-sm sm:text-[15px] font-bold text-[#0f1c2e] leading-snug pt-0.5">
                    {faq.question}
                  </h3>
                </div>

                <span
                  aria-hidden="true"
                  className={`shrink-0 h-8 w-8 rounded-full grid place-items-center border transition-transform duration-200 ${
                    isOpen
                      ? "bg-[#eaf4f2] border-[#0f766e]/30 text-[#0f766e] rotate-180"
                      : "bg-white border-slate-200 text-slate-600"
                  }`}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </span>
              </button>

              {isOpen && (
                <div className="px-5 pb-5 pt-1 border-t border-slate-100 flex items-start gap-3">
                  <span className="shrink-0 mt-0.5 rounded-lg bg-[#f4f7f9] border border-slate-200 px-2 py-0.5 font-sans text-[11px] font-extrabold text-[#0f766e]">
                    Ans.
                  </span>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-0.5">
                    {faq.answer}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
