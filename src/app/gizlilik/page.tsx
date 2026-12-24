"use client";

import React, { useEffect, useState } from "react";
import LegalPage from "@/components/legal/LegalPage";
import { ClauseList, SellerCard } from "@/components/legal/LegalDoc";
import { PRIVACY_TEXT, PRIVACY_UPDATED } from "@/data/legal/privacy";
import { useLanguage } from "@/context/LanguageContext";
import { setTrackingOff, trackingOff } from "@/lib/visitId";

export default function PrivacyPage() {
  const { language } = useLanguage();
  const d = PRIVACY_TEXT[language] || PRIVACY_TEXT.tr;
  const [off, setOff] = useState(false);
  useEffect(() => setOff(trackingOff()), []);

  return (
    <LegalPage title={d.title} updated={PRIVACY_UPDATED}>
      <p className="mt-6 text-slate-700 leading-relaxed">{d.intro}</p>
      <ClauseList clauses={d.sections} />
      <section className="mt-8 p-5 rounded-2xl border border-slate-200 bg-white">
        <h2 className="font-display text-xl text-versace-green-900">{d.optOutTitle}</h2>
        <p className="mt-2 text-sm text-slate-700" role="status">
          {off ? d.optOutOffState : d.optOutText}
        </p>
        <button
          type="button"
          onClick={() => {
            setTrackingOff(!off);
            setOff(trackingOff());
          }}
          className="mt-3 px-5 py-2.5 rounded-xl bg-versace-green-900 hover:bg-versace-green-700 text-versace-gold-50 text-sm font-semibold transition-colors"
        >
          {off ? d.optOutOn : d.optOutOff}
        </button>
      </section>
      <SellerCard title={d.controller} />
    </LegalPage>
  );
}
