"use client";

import React from "react";
import LegalPage from "@/components/legal/LegalPage";
import { SellerCard } from "@/components/legal/LegalDoc";
import { SALES_TEXT } from "@/data/legal/sales";
import { useLanguage } from "@/context/LanguageContext";

export default function ContactPage() {
  const { language } = useLanguage();
  const d = SALES_TEXT[language] || SALES_TEXT.tr;

  return (
    <LegalPage title={d.contactTitle} updated={null}>
      <p className="mt-6 text-slate-700 leading-relaxed">{d.contactIntro}</p>
      <SellerCard title={d.seller} />
    </LegalPage>
  );
}
