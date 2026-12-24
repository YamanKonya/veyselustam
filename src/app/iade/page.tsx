"use client";

import React from "react";
import LegalPage from "@/components/legal/LegalPage";
import { ClauseList } from "@/components/legal/LegalDoc";
import { SALES_TEXT } from "@/data/legal/sales";
import { useLanguage } from "@/context/LanguageContext";

// Teslimat, cayma hakkı ve iade; maddeler sözleşmeyle aynı kaynaktan gelir.
export default function ReturnsPage() {
  const { language } = useLanguage();
  const d = SALES_TEXT[language] || SALES_TEXT.tr;

  return (
    <LegalPage title={d.returnsTitle}>
      <p className="mt-6 text-slate-700 leading-relaxed">{d.returnsIntro}</p>
      {d.prevails && <p className="mt-3 text-sm text-slate-500">{d.prevails}</p>}
      <ClauseList clauses={[d.delivery, d.withdrawal, d.exception, d.defect, d.disputes]} />
    </LegalPage>
  );
}
