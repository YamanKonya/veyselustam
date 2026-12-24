import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Teslimat, Cayma Hakkı ve İade",
  description: "Teslimat süresi, 14 günlük cayma hakkı ve kusurlu ürünlerde haklarınız.",
  alternates: { canonical: "/iade" },
};

export default function ReturnsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
