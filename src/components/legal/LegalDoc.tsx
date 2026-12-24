"use client";

import React from "react";
import { useLanguage } from "@/context/LanguageContext";
import { SALES_TEXT, type Clause } from "@/data/legal/sales";
import { sellerRows } from "@/lib/seller";
import { translateProduct } from "@/i18n/productTranslations";
import type { OrderItem, Product, ShippingAddress } from "@/types";

export type LegalOrder = {
  customer: ShippingAddress;
  items: Pick<OrderItem, "productId" | "title" | "price" | "quantity" | "ringSize">[];
  total: number;
  /** Seçilen ödeme yönteminin adı, sayfa dilinde */
  payment: string;
  date?: string;
  orderNo?: string;
};

const money = (n: number) => `₺${n.toLocaleString("tr-TR", { minimumFractionDigits: 2 })}`;

export function ClauseList({ clauses }: { clauses: Clause[] }) {
  return (
    <>
      {clauses.map((c) => (
        <section key={c.h} className="mt-8">
          <h2 className="font-display text-xl sm:text-2xl text-versace-green-900">{c.h}</h2>
          {c.p.map((p, i) => (
            <p key={i} className="mt-3 text-slate-700 leading-relaxed">
              {p}
            </p>
          ))}
        </section>
      ))}
    </>
  );
}

export function SellerCard({ title }: { title: string }) {
  const { language } = useLanguage();
  return (
    <section className="mt-8">
      <h2 className="font-display text-xl sm:text-2xl text-versace-green-900">{title}</h2>
      <dl className="mt-3 divide-y divide-slate-200 border-y border-slate-200">
        {sellerRows(language).map(([label, value]) => (
          <div key={label} className="py-2.5 sm:flex sm:gap-4">
            <dt className="sm:w-56 flex-shrink-0 text-sm text-slate-500">{label}</dt>
            <dd className="text-slate-900 break-words">
              <bdi>{value}</bdi>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Ön bilgilendirme formu ya da sözleşme. Sipariş verilirse o siparişin bilgileriyle dolar. */
export default function LegalDoc({ kind, order }: { kind: "preinfo" | "contract"; order?: LegalOrder }) {
  const { language } = useLanguage();
  const d = SALES_TEXT[language] || SALES_TEXT.tr;
  const { delivery, withdrawal, exception, defect, disputes, acceptance } = d;
  const c = order?.customer;

  return (
    <div>
      <p className="mt-6 text-slate-700 leading-relaxed">{kind === "preinfo" ? d.preInfoIntro : d.contractIntro}</p>
      {d.prevails && <p className="mt-3 text-sm text-slate-500">{d.prevails}</p>}

      <SellerCard title={d.seller} />

      {c && (c.fullName || c.address) && (
        <section className="mt-8">
          <h2 className="font-display text-xl sm:text-2xl text-versace-green-900">{d.buyer}</h2>
          <p className="mt-3 text-slate-700 leading-relaxed">
            {c.fullName}
            <br />
            {[c.address, c.district, c.city].filter(Boolean).join(", ")}
            <br />
            <bdi>{[c.phone, c.email].filter(Boolean).join(" · ")}</bdi>
          </p>
        </section>
      )}

      <section className="mt-8">
        <h2 className="font-display text-xl sm:text-2xl text-versace-green-900">{d.order}</h2>
        {order ? (
          <>
            <ul className="mt-3 divide-y divide-slate-200 border-y border-slate-200">
              {order.items.map((i, n) => (
                <li key={n} className="py-2.5 flex justify-between gap-4 text-slate-700">
                  <span>
                    {translateProduct({ id: i.productId, title: i.title, description: "" } as Product, language).title}
                    {i.ringSize ? ` · ${d.size}: ${i.ringSize}` : ""}
                    {" × "}
                    {i.quantity}
                  </span>
                  <span className="tabular-nums whitespace-nowrap">{money(i.price * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-slate-900 font-semibold">
              {d.total}: <span className="tabular-nums">{money(order.total)}</span>
            </p>
            <p className="mt-1 text-slate-700">{d.taxNote}</p>
            <p className="mt-1 text-slate-700">
              {d.payment}: {order.payment}
            </p>
            {order.orderNo && (
              <p className="mt-1 text-slate-700">
                {d.orderNo}: <bdi>{order.orderNo}</bdi>
              </p>
            )}
            {order.date && (
              <p className="mt-1 text-slate-700">
                {d.date}: <bdi>{order.date}</bdi>
              </p>
            )}
          </>
        ) : (
          <>
            <p className="mt-3 text-slate-700 leading-relaxed">{d.orderGeneric}</p>
            <p className="mt-3 text-slate-700 leading-relaxed">{d.taxNote}</p>
          </>
        )}
      </section>

      <ClauseList clauses={[delivery, withdrawal, exception, defect, disputes, acceptance]} />
    </div>
  );
}
