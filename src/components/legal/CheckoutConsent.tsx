"use client";

import React, { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { LEGAL_UI } from "@/data/legal/ui";
import { SALES_TEXT } from "@/data/legal/sales";
import LegalDoc, { type LegalOrder } from "./LegalDoc";
import { withLinks } from "./withLinks";

/** Ödeme adımındaki onay kutusu; metinler bu siparişin bilgileriyle aynı sayfada açılır. */
export default function CheckoutConsent({
  checked,
  onChange,
  order,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  order: LegalOrder;
}) {
  const { language } = useLanguage();
  const ui = LEGAL_UI[language] || LEGAL_UI.tr;
  const texts = SALES_TEXT[language] || SALES_TEXT.tr;
  const [open, setOpen] = useState<"preinfo" | "contract" | null>(null);

  const opener = (kind: "preinfo" | "contract", label: string) => (
    <button
      type="button"
      aria-expanded={open === kind}
      onClick={() => setOpen(open === kind ? null : kind)}
      className="font-semibold text-amber-800 underline underline-offset-2 hover:text-amber-600"
    >
      {label}
    </button>
  );

  return (
    <div className="space-y-3 text-sm text-slate-700">
      <p>{ui.beforeOrder}</p>
      <div className="flex items-start gap-3">
        <input
          id="legal-consent"
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-labelledby="legal-consent-text"
          className="mt-0.5 w-5 h-5 flex-shrink-0 accent-amber-600"
        />
        <p id="legal-consent-text" className="leading-relaxed">
          {withLinks(ui.consent, { pre: opener("preinfo", ui.pre), contract: opener("contract", ui.contract) })}
        </p>
      </div>
      {open && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50">
          <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-200">
            <strong className="text-slate-900">{open === "preinfo" ? texts.preInfoTitle : texts.contractTitle}</strong>
            <button type="button" onClick={() => setOpen(null)} className="text-xs font-semibold text-slate-600 underline">
              {ui.close}
            </button>
          </div>
          <div className="max-h-96 overflow-y-auto px-4 pb-5" tabIndex={0}>
            <LegalDoc kind={open} order={order} />
          </div>
        </div>
      )}
      <p className="text-xs text-slate-500">
        {withLinks(ui.privacyNote, {
          privacy: (
            <a href="/gizlilik" target="_blank" className="underline hover:text-slate-800">
              {ui.privacy}
            </a>
          ),
        })}
      </p>
    </div>
  );
}
