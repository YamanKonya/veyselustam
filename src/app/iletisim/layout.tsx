import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "İletişim",
  description: "Veysel Ustam telefon, WhatsApp, adres ve satıcı bilgileri.",
  alternates: { canonical: "/iletisim" },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
