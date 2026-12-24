"use client";

import React, { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { LEGAL_UI } from "@/data/legal/ui";
import { SALES_TEXT } from "@/data/legal/sales";
import LegalDoc, { type LegalOrder } from "./LegalDoc";

/** Sipariş sayfasında müşterinin saklayabileceği sözleşme nüshası. */
export default function OrderContract({ order }: { order: LegalOrder }) {
  const { language } = useLanguage();
  const ui = LEGAL_UI[language] || LEGAL_UI.tr;
  const texts = SALES_TEXT[language] || SALES_TEXT.tr;
  const [open, setOpen] = useState(false);

  const print = () => {
    document.body.classList.add("print-legal");
    window.print();
    document.body.classList.remove("print-legal");
  };

  return (
    <div className="border border-slate-200 rounded-2xl">
      <div className="p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <strong className="text-slate-900">
          {texts.preInfoTitle} · {texts.contractTitle}
        </strong>
        <div className="flex gap-4 text-xs font-semibold text-amber-800">
          <button type="button" className="underline" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? ui.close : ui.showContract}
          </button>
          {open && (
            <button type="button" className="underline" onClick={print}>
              {texts.print}
            </button>
          )}
        </div>
      </div>
      {open && (
        <div className="legal-print max-h-[32rem] overflow-y-auto border-t border-slate-200 px-4 pb-6">
          <h2 className="mt-6 font-display text-2xl text-versace-green-900">{texts.preInfoTitle}</h2>
          <LegalDoc kind="preinfo" order={order} />
          <h2 className="mt-12 font-display text-2xl text-versace-green-900">{texts.contractTitle}</h2>
          <LegalDoc kind="contract" order={order} />
        </div>
      )}
    </div>
  );
}
