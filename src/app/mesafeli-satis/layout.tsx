import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mesafeli Satış Sözleşmesi",
  description: "Veysel Ustam mesafeli satış sözleşmesi.",
  alternates: { canonical: "/mesafeli-satis" },
};

export default function SalesContractLayout({ children }: { children: React.ReactNode }) {
  return children;
}
