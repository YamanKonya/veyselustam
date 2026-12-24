"use client";

import React from "react";
import Navbar from "@/components/layout/Navbar";
import CartDrawer from "@/components/cart/CartDrawer";
import SiteFooter from "@/components/layout/SiteFooter";
import { useLanguage } from "@/context/LanguageContext";
import { CONTACT, whatsappLink } from "@/lib/contact";
import { LEGAL_UPDATED, SALES_TEXT } from "@/data/legal/sales";

/** Yasal sayfaların ortak çerçevesi: başlık, güncelleme tarihi, metin ve iletişim kutusu. */
export default function LegalPage({
  title,
  updated = LEGAL_UPDATED,
  children,
}: {
  title: string;
  /** Tarih; null ise gösterilmez */
  updated?: string | null;
  children: React.ReactNode;
}) {
  const { language } = useLanguage();
  const d = SALES_TEXT[language] || SALES_TEXT.tr;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <CartDrawer />
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <h1 className="font-display text-3xl sm:text-4xl text-versace-green-900">{title}</h1>
        {updated && (
          <p className="text-xs text-slate-500 mt-2">
            {d.updated}: <span className="tabular-nums">{updated}</span>
          </p>
        )}
        {children}
        <section className="mt-10 p-5 rounded-2xl bg-versace-green-900 text-versace-green-100">
          <h2 className="font-display text-xl text-versace-gold-500">{d.contactTitle}</h2>
          <p className="mt-2 text-sm leading-relaxed">
            Veysel Ustam · {CONTACT.address}
            <br />
            <a href={`tel:${CONTACT.phoneE164}`} className="hover:text-white tabular-nums" dir="ltr">
              {CONTACT.phoneDisplay}
            </a>
            {" · "}
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="hover:text-white" dir="ltr">
              WhatsApp
            </a>
            {" · "}
            <a href={`https://instagram.com/${CONTACT.instagram}`} target="_blank" rel="noopener noreferrer" className="hover:text-white" dir="ltr">
              @{CONTACT.instagram}
            </a>
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
