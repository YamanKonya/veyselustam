// Card payment from the browser's side: the checkout and the order page ask the
// server to open iyzico's secure page for an order. The server checks the prices.

/** Shown only when the owner turned it on in Vercel (NEXT_PUBLIC_CARD_PAYMENT=1) */
export const CARD_PAYMENT_ON = process.env.NEXT_PUBLIC_CARD_PAYMENT === "1";

export type CardStart = { url: string } | { paid: true } | { error: string };

export async function startCardPayment(orderId: string, language: string): Promise<CardStart> {
  try {
    const res = await fetch("/api/payment/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, locale: language === "tr" ? "tr" : "en" }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && typeof data.url === "string") return { url: data.url };
    if (res.ok && data.paid) return { paid: true };
    return { error: typeof data.error === "string" ? data.error : "server_error" };
  } catch {
    return { error: "network" };
  }
}

/** Whether iyzico has a successful payment for the order (null = could not ask) */
export async function cardPaymentStatus(
  orderId: string
): Promise<{ paid: boolean; paymentId?: string; paidPrice?: number } | null> {
  try {
    const res = await fetch(`/api/payment/status?o=${encodeURIComponent(orderId)}`, { cache: "no-store" });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
