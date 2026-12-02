// Server only: imported by the /api/payment routes, never by client code.
import crypto from "crypto";
import { Order } from "@/types";

// Card payment through iyzico's hosted checkout form (3D Secure). Card details
// are typed on iyzico's page, never on ours. The keys live only in Vercel's
// environment variables (and .env.local for local tests), never in the repo:
//   IYZICO_API_KEY, IYZICO_SECRET_KEY
//   IYZICO_BASE_URL  https://sandbox-api.iyzipay.com (test) or https://api.iyzipay.com (live)
// The checkout shows the card option only when NEXT_PUBLIC_CARD_PAYMENT=1.

const config = () => ({
  apiKey: process.env.IYZICO_API_KEY || "",
  secretKey: process.env.IYZICO_SECRET_KEY || "",
  baseUrl: (process.env.IYZICO_BASE_URL || "https://sandbox-api.iyzipay.com").replace(/\/+$/, ""),
});

export const iyzicoConfigured = () => {
  const c = config();
  return Boolean(c.apiKey && c.secretKey);
};

export type IyzicoResponse = {
  status: "success" | "failure";
  errorCode?: string;
  errorMessage?: string;
  [key: string]: unknown;
};

/** POST to iyzico with the IYZWSv2 signature. */
export async function iyzicoPost(path: string, body: Record<string, unknown>): Promise<IyzicoResponse> {
  const { apiKey, secretKey, baseUrl } = config();
  if (!apiKey || !secretKey) throw new Error("iyzico-not-configured");
  const json = JSON.stringify(body);
  const randomKey = `${Date.now()}${crypto.randomBytes(6).toString("hex")}`;
  const signature = crypto.createHmac("sha256", secretKey).update(randomKey + path + json).digest("hex");
  const auth = Buffer.from(`apiKey:${apiKey}&randomKey:${randomKey}&signature:${signature}`).toString("base64");
  const res = await fetch(baseUrl + path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `IYZWSv2 ${auth}`,
      "x-iyzi-rnd": randomKey,
    },
    body: json,
    cache: "no-store",
  });
  return (await res.json()) as IyzicoResponse;
}

/** iyzico wants prices as strings with a decimal point, e.g. "1250.0" */
export const iyzicoPrice = (n: number) => {
  const s = String(Math.round(n * 100) / 100);
  return s.includes(".") ? s : `${s}.0`;
};

const clip = (s: string | undefined, n: number, fallback: string) => {
  const v = (s || "").replace(/\s+/g, " ").trim();
  return (v || fallback).slice(0, n);
};

/** Starts the hosted checkout form for an order. Prices must already be checked. */
export async function startCheckoutForm(opts: {
  order: Order & { id: string };
  locale: "tr" | "en";
  callbackUrl: string;
  ip: string;
}) {
  const { order, locale, callbackUrl, ip } = opts;
  const c = order.customerInfo;
  const parts = clip(c.fullName, 100, "Müşteri").split(" ");
  const surname = parts.length > 1 ? parts.pop()! : "-";
  const name = parts.join(" ") || "-";
  const address = {
    contactName: clip(c.fullName, 100, "Müşteri"),
    city: clip(c.city, 50, "Konya"),
    country: "Turkey",
    address: clip(`${c.address} ${c.district}`, 250, "-"),
  };
  const basketItems = order.items.map((item, i) => ({
    id: clip(item.productId, 60, `item-${i}`),
    name: clip(item.title, 120, "Gümüş yüzük"),
    category1: "Takı",
    itemType: "PHYSICAL",
    price: iyzicoPrice(item.price * item.quantity),
  }));
  const total = iyzicoPrice(order.items.reduce((s, i) => s + i.price * i.quantity, 0));
  const now = new Date().toISOString().replace("T", " ").slice(0, 19);

  return iyzicoPost("/payment/iyzipos/checkoutform/initialize/auth/ecom", {
    locale,
    conversationId: order.id,
    price: total,
    paidPrice: total,
    currency: "TRY",
    basketId: order.id,
    paymentGroup: "PRODUCT",
    callbackUrl,
    enabledInstallments: [1],
    buyer: {
      id: clip(order.userId, 60, "guest"),
      name,
      surname,
      gsmNumber: clip(c.phone, 20, "-"),
      email: clip(c.email, 100, "musteri@veyselustam.com"),
      // The shop does not ask for the TC kimlik no; iyzico accepts this placeholder
      identityNumber: "11111111111",
      registrationDate: now,
      lastLoginDate: now,
      registrationAddress: address.address,
      city: address.city,
      country: address.country,
      ip: ip || "85.34.78.112",
    },
    shippingAddress: address,
    billingAddress: address,
    basketItems,
  });
}

/** Result of a checkout form, by the token iyzico posts to the callback. */
export const retrieveCheckoutForm = (token: string) =>
  iyzicoPost("/payment/iyzipos/checkoutform/auth/ecom/detail", { locale: "tr", token });

/** Payment made for an order (conversationId = order id), if any. */
export const retrievePaymentForOrder = (orderId: string) =>
  iyzicoPost("/payment/detail", { locale: "tr", conversationId: orderId, paymentConversationId: orderId });

/** A successful, not-fraud-flagged payment */
export const isPaid = (r: IyzicoResponse) =>
  r.status === "success" && r.paymentStatus === "SUCCESS" && (r.fraudStatus === undefined || Number(r.fraudStatus) === 1);
