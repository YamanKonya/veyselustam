import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gizlilik ve KVKK Aydınlatma Metni",
  description: "Veysel Ustam sitesinde hangi kişisel verilerin neden işlendiği ve haklarınız.",
  alternates: { canonical: "/gizlilik" },
};

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
