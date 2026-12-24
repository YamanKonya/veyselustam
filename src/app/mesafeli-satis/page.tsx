"use client";

import React from "react";
import LegalPage from "@/components/legal/LegalPage";
import LegalDoc from "@/components/legal/LegalDoc";
import { SALES_TEXT } from "@/data/legal/sales";
import { useLanguage } from "@/context/LanguageContext";

export default function SalesContractPage() {
  const { language } = useLanguage();
  const d = SALES_TEXT[language] || SALES_TEXT.tr;

  return (
    <LegalPage title={d.contractTitle}>
      <LegalDoc kind="contract" />
    </LegalPage>
  );
}
