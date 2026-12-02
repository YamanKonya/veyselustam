import { iyzicoConfigured, isPaid, retrievePaymentForOrder } from "@/lib/iyzico";

// Whether an order's card payment went through, asked from iyzico. The order page
// uses it to show "paid"; the admin orders page uses it to mark the order paid and
// write the money into the cash book.
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const orderId = (new URL(req.url).searchParams.get("o") || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64);
  const headers = { "Cache-Control": "no-store" };
  if (!iyzicoConfigured()) return Response.json({ error: "not_configured" }, { status: 503, headers });
  if (orderId.length < 6) return Response.json({ error: "bad_request" }, { status: 400, headers });
  try {
    const r = await retrievePaymentForOrder(orderId);
    if (isPaid(r) && r.basketId === orderId) {
      return Response.json(
        { paid: true, paymentId: String(r.paymentId || ""), paidPrice: Number(r.paidPrice) || 0 },
        { headers }
      );
    }
    return Response.json({ paid: false }, { headers });
  } catch (err) {
    console.error("payment status failed", err);
    return Response.json({ error: "server_error" }, { status: 500, headers });
  }
}
