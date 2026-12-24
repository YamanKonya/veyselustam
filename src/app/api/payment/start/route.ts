import { Order } from "@/types";
import { getStoredProductFresh, readPublicDoc } from "@/lib/seo";
import { iyzicoConfigured, isPaid, retrievePaymentForOrder, startCheckoutForm } from "@/lib/iyzico";

// Opens iyzico's secure card page for an order the customer has just placed with
// "Kartla öde". The amount is never taken from the browser: every line is checked
// against the product's current price in Firestore before the page is opened.
export const dynamic = "force-dynamic";

const fail = (error: string, status: number) =>
  Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  if (!iyzicoConfigured()) return fail("not_configured", 503);

  let body: { orderId?: unknown; locale?: unknown };
  try {
    body = await req.json();
  } catch {
    return fail("bad_request", 400);
  }
  const orderId = typeof body.orderId === "string" ? body.orderId.trim() : "";
  if (!/^[A-Za-z0-9_-]{6,64}$/.test(orderId)) return fail("bad_request", 400);
  const locale = body.locale === "tr" ? "tr" : "en";

  try {
    const order = await readPublicDoc<Order>("orders", orderId);
    if (!order) return fail("not_found", 404);
    if (order.paymentMethod !== "kart") return fail("not_card", 400);
    if (order.status === "cancelled") return fail("cancelled", 409);
    if (order.payment?.status === "paid") return fail("already_paid", 409);
    if (Date.now() - new Date(order.createdAt).getTime() > 3 * 86400000) return fail("expired", 409);
    if (!Array.isArray(order.items) || order.items.length === 0 || order.items.length > 20) return fail("bad_order", 400);

    // Prices must match the shop's current prices
    let sum = 0;
    for (const item of order.items) {
      const qty = Number(item.quantity);
      if (!Number.isInteger(qty) || qty < 1 || qty > 20) return fail("bad_order", 400);
      const product = await getStoredProductFresh(item.productId);
      if (!product || product.isActive === false || !(product.price > 0) || Number(item.price) !== Number(product.price)) {
        return fail("price_changed", 409);
      }
      sum += product.price * qty;
    }
    if (Math.abs(sum - Number(order.totalAmount)) > 0.009) return fail("price_changed", 409);

    // Paid already (e.g. the customer came back with the browser's back button)
    const previous = await retrievePaymentForOrder(orderId).catch(() => null);
    if (previous && isPaid(previous) && previous.basketId === orderId) return Response.json({ paid: true });

    const origin = new URL(req.url).origin;
    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
    const result = await startCheckoutForm({
      order,
      locale,
      ip,
      callbackUrl: `${origin}/api/payment/callback?o=${encodeURIComponent(orderId)}`,
    });
    if (result.status !== "success" || typeof result.paymentPageUrl !== "string") {
      console.error("iyzico initialize failed", result.errorCode, result.errorMessage);
      return fail("provider_error", 502);
    }
    return Response.json({ url: result.paymentPageUrl }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("payment start failed", err);
    return fail("server_error", 500);
  }
}
