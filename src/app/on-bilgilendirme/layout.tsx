import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ön Bilgilendirme Formu",
  description: "Sipariş öncesi ön bilgilendirme formu.",
  alternates: { canonical: "/on-bilgilendirme" },
};

export default function PreInfoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
