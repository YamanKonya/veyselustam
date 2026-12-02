import { isPaid, retrieveCheckoutForm } from "@/lib/iyzico";

// iyzico's card page posts the customer back here with a token. The result is
// asked from iyzico server to server (the browser's word is not trusted), then
// the customer is sent to the order page with ?odeme=ok or ?odeme=hata.
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const url = new URL(req.url);
  const orderId = (url.searchParams.get("o") || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64);
  let ok = false;
  try {
    const form = await req.formData();
    const token = String(form.get("token") || "");
    if (token && orderId) {
      const result = await retrieveCheckoutForm(token);
      ok = isPaid(result) && result.basketId === orderId;
      if (!ok) console.warn("iyzico payment not completed", orderId, result.errorCode, result.paymentStatus);
    }
  } catch (err) {
    console.error("payment callback failed", err);
  }
  const target = orderId ? `/order-success/${orderId}?odeme=${ok ? "ok" : "hata"}` : "/";
  return Response.redirect(new URL(target, url.origin), 303);
}
